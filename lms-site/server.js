import express from 'express'
import { readFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { createHmac, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import pg from 'pg'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createPdfMcpServer } from './mcp-pdf-server.js'
import { answerFromPassages } from './chatbot-answer.js'

const localEnvPath = fileURLToPath(new URL('../.env', import.meta.url))
dotenv.config({ path: localEnvPath })
let localEnvContents = ''
try {
  localEnvContents = readFileSync(localEnvPath, 'utf8')
} catch {
  // The API can still run without a local .env when standard PG* variables are set.
}
const localEnv = dotenv.parse(localEnvContents)

function localDatabaseSetting(key) {
  const line = localEnvContents.split(/\r?\n/).find((entry) => new RegExp(`^\\s*${key}\\s*=`).test(entry))
  if (!line) return localEnv[key]
  const value = line.slice(line.indexOf('=') + 1).trim()
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return localEnv[key]
  }
  return value
}

const app = express()
const port = Number(process.env.API_PORT) || 3001
const catalogPath = new URL('./courses.json', import.meta.url)
const { Pool } = pg
const scrypt = promisify(scryptCallback)
const revokedTokens = new Set()
const pool = new Pool(process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.PGHOST || process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.PGPORT || process.env.DB_PORT) || 5432,
      database: process.env.PGDATABASE || process.env.DB_NAME || 'postgres',
      user: process.env.PGUSER || process.env.DB_USER || localDatabaseSetting('username') || process.env.username,
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD || localDatabaseSetting('password') || process.env.password,
      connectionTimeoutMillis: 3000,
    })

app.use(express.json({ limit: '10kb' }))

let authSchemaReady
async function ensureAuthTables() {
  if (!authSchemaReady) {
    authSchemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS roles (
          id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          name TEXT NOT NULL UNIQUE CHECK (name IN ('ADMIN', 'FACULTY', 'STUDENT'))
        );
        CREATE TABLE IF NOT EXISTS users (
          id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role_id SMALLINT NOT NULL REFERENCES roles(id),
          status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING', 'DISABLED')),
          course_id TEXT,
          remarks TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE UNIQUE INDEX IF NOT EXISTS users_email_normalized_unique ON users (LOWER(email));
        INSERT INTO roles (name) VALUES ('ADMIN'), ('FACULTY'), ('STUDENT') ON CONFLICT (name) DO NOTHING;
      `)
    })().catch((error) => { authSchemaReady = undefined; throw error })
  }
  return authSchemaReady
}

async function ensureFacultyTables() {
  const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
  if (!Array.isArray(catalog)) throw new Error('Course catalog is unavailable.')
  await pool.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price NUMERIC,
      currency TEXT NOT NULL DEFAULT 'INR',
      duration TEXT NOT NULL DEFAULT '',
      difficulty_level TEXT NOT NULL DEFAULT '',
      modules JSONB NOT NULL DEFAULT '[]'::jsonb
    );
    CREATE TABLE IF NOT EXISTS faculty_courses (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      faculty_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT faculty_courses_unique UNIQUE (faculty_id, course_id)
    );
  `)
  for (const course of catalog) {
    await pool.query(
      `INSERT INTO courses (id, name, description, price, currency, duration, difficulty_level, modules)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
       ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, description=EXCLUDED.description,
       price=EXCLUDED.price, currency=EXCLUDED.currency, duration=EXCLUDED.duration,
       difficulty_level=EXCLUDED.difficulty_level, modules=EXCLUDED.modules`,
      [course.id, course.name, course.description || '', course.price ?? null, course.currency || 'INR', course.duration || '', course.difficultyLevel || '', JSON.stringify(course.modules || [])],
    )
  }
}

async function ensureFacultyLearningTables() {
  await ensureAuthTables()
  await ensureFacultyTables()
  await ensureRegistrationTable()
  await pool.query(`
    CREATE TABLE IF NOT EXISTS assignments (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      faculty_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id TEXT NOT NULL REFERENCES courses(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      assigned_date DATE NOT NULL,
      due_date DATE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT assignments_due_date_valid CHECK (due_date >= assigned_date)
    );
    CREATE TABLE IF NOT EXISTS student_assignments (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
      student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT student_assignments_unique UNIQUE (assignment_id, student_id)
    );
  `)
}

function requireRole(role) {
  return async (request, response, next) => {
    if (!request.auth) return response.status(401).json({ message: 'Sign in is required to access this resource.' })
    try {
      await ensureAuthTables()
      const { rows } = await pool.query(
        `SELECT r.name AS role FROM users u JOIN roles r ON r.id = u.role_id
         WHERE u.id = $1 AND u.status = 'ACTIVE'`, [request.auth.sub],
      )
      if (rows[0]?.role !== role || request.auth.role !== role) return response.status(403).json({ message: 'You do not have permission to perform this action.' })
      return next()
    } catch {
      return response.status(503).json({ message: 'Authorization is temporarily unavailable.' })
    }
  }
}

function authSecret() {
  return process.env.AUTH_JWT_SECRET || process.env.JWT_SECRET
}

function createAccessToken(user) {
  const secret = authSecret()
  if (!secret || secret.length < 32) throw new Error('Authentication signing key is not configured.')
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const payload = Buffer.from(JSON.stringify({ sub: String(user.id), role: user.role, email: user.email, jti: randomUUID(), exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')
  const unsigned = `${header}.${payload}`
  return `${unsigned}.${createHmac('sha256', secret).update(unsigned).digest('base64url')}`
}

function readAccessToken(request) {
  const value = request.get('authorization') || ''
  if (!value.startsWith('Bearer ')) return null
  const token = value.slice(7)
  const parts = token.split('.')
  if (parts.length !== 3 || !authSecret()) return null
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString())
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    if (header.alg !== 'HS256' || !payload.sub || !payload.role || !payload.jti || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000) || revokedTokens.has(payload.jti)) return null
    const expected = createHmac('sha256', authSecret()).update(`${parts[0]}.${parts[1]}`).digest()
    const supplied = Buffer.from(parts[2], 'base64url')
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null
    return payload
  } catch { return null }
}

function requireAuth(request, response, next) {
  request.auth = readAccessToken(request)
  if (!request.auth) return response.status(401).json({ message: 'Sign in is required to access this resource.' })
  return next()
}

async function searchRequirementsPdf(query) {
  const client = new Client({ name: 'lms-chat-api', version: '1.0.0' })
  const server = createPdfMcpServer()
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  try {
    await Promise.all([client.connect(clientTransport), server.connect(serverTransport)])
    const tools = await client.listTools()
    if (!tools.tools.some((tool) => tool.name === 'search_lms_requirements')) throw new Error('Requirements search tool is unavailable.')
    const result = await client.callTool({ name: 'search_lms_requirements', arguments: { query } })
    if (result.isError) throw new Error('Requirements PDF search failed.')
    const passages = result.structuredContent?.passages
      || JSON.parse(result.content?.find((item) => item.type === 'text')?.text || '{}').passages
      || []
    return passages.filter((passage) => Number.isInteger(passage.page) && typeof passage.text === 'string')
  } finally {
    await client.close().catch(() => {})
    await server.close().catch(() => {})
  }
}

const chatbotRequests = new Map()
function allowChatbotRequest(userId) {
  const now = Date.now()
  const recent = (chatbotRequests.get(userId) || []).filter((timestamp) => now - timestamp < 60_000)
  if (recent.length >= 20) return false
  recent.push(now)
  chatbotRequests.set(userId, recent)
  return true
}

app.post('/api/chat', requireAuth, async (request, response) => {
  const message = typeof request.body?.message === 'string' ? request.body.message.trim() : ''
  if (!message || message.length > 1000) return response.status(400).json({ message: 'Enter a question of up to 1,000 characters.' })
  if (!allowChatbotRequest(String(request.auth.sub))) return response.status(429).json({ message: 'You’re sending questions too quickly. Please wait a moment and try again.' })

  try {
    await ensureAuthTables()
    const { rows } = await pool.query(`SELECT 1 FROM users WHERE id = $1 AND status = 'ACTIVE' LIMIT 1`, [request.auth.sub])
    if (!rows.length) return response.status(401).json({ message: 'Your session is no longer active. Please sign in again.' })

    const passages = await searchRequirementsPdf(message)
    return response.json({
      answer: answerFromPassages(passages),
      sources: [...new Set(passages.map((passage) => passage.page))].map((page) => ({ document: 'LMSPrd.pdf', page })),
    })
  } catch {
    console.error('Chatbot document search failed.')
    return response.status(503).json({ message: 'The assistant could not access the requirements document. Please retry.' })
  }
})

app.get('/api/auth/me', requireAuth, async (request, response) => {
  try {
    await ensureAuthTables()
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.status, r.name AS role FROM users u
       JOIN roles r ON r.id = u.role_id WHERE u.id = $1`, [request.auth.sub],
    )
    const user = rows[0]
    if (!user || user.status !== 'ACTIVE' || user.role !== request.auth.role) return response.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' })
    return response.json({ id: String(user.id), name: user.name, email: user.email, role: user.role })
  } catch {
    return response.status(503).json({ message: 'Account information is temporarily unavailable.' })
  }
})

app.post('/api/auth/logout', requireAuth, (request, response) => {
  revokedTokens.add(request.auth.jti)
  return response.status(204).end()
})

app.get('/api/admin/faculty', requireAuth, requireRole('ADMIN'), async (_request, response) => {
  try {
    await ensureFacultyTables()
    const { rows } = await pool.query(`
      SELECT u.id, u.name, u.email, u.status,
        COALESCE(json_agg(json_build_object('id', c.id, 'name', c.name)) FILTER (WHERE c.id IS NOT NULL), '[]') AS courses
      FROM users u JOIN roles r ON r.id = u.role_id
      LEFT JOIN faculty_courses fc ON fc.faculty_id = u.id
      LEFT JOIN courses c ON c.id = fc.course_id
      WHERE r.name = 'FACULTY' GROUP BY u.id ORDER BY u.name ASC
    `)
    const courseResult = await pool.query('SELECT id, name FROM courses ORDER BY name ASC')
    return response.json({ faculty: rows, courses: courseResult.rows })
  } catch {
    console.error('Faculty directory is temporarily unavailable.')
    return response.status(503).json({ message: 'Faculty management is temporarily unavailable.' })
  }
})

app.post('/api/admin/faculty', requireAuth, requireRole('ADMIN'), async (request, response) => {
  const body = request.body && typeof request.body === 'object' && !Array.isArray(request.body) ? request.body : {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  const courseIds = Array.isArray(body.courseIds) ? [...new Set(body.courseIds.filter((id) => typeof id === 'string'))] : []
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password) || courseIds.length === 0) {
    return response.status(400).json({ message: 'Enter a valid name, email, strong password, and select at least one course.' })
  }
  let client
  try {
    await ensureFacultyTables()
    const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
    if (courseIds.some((id) => !catalog.some((course) => course.id === id))) return response.status(422).json({ message: 'One or more selected courses are unavailable. Refresh and try again.' })
    client = await pool.connect()
    await client.query('BEGIN')
    const passwordHash = await hashPassword(password)
    const { rows } = await client.query(
      `INSERT INTO users (name, email, password_hash, role_id, status)
       SELECT $1,$2,$3,id,'ACTIVE' FROM roles WHERE name='FACULTY'
       RETURNING id, name, email, status`, [name, email, passwordHash],
    )
    const faculty = rows[0]
    if (!faculty) throw new Error('Faculty role is not configured.')
    for (const courseId of courseIds) await client.query('INSERT INTO faculty_courses (faculty_id, course_id) VALUES ($1,$2)', [faculty.id, courseId])
    await client.query('COMMIT')
    return response.status(201).json({ faculty: { ...faculty, id: String(faculty.id), courses: catalog.filter((course) => courseIds.includes(course.id)).map(({ id, name: courseName }) => ({ id, name: courseName })) } })
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {})
    if (error.code === '23505') return response.status(409).json({ message: 'An account with this email already exists.' })
    console.error('Faculty creation is temporarily unavailable.')
    return response.status(503).json({ message: 'Faculty account could not be created. Please try again.' })
  } finally {
    client?.release()
  }
})

function validDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

app.get('/api/faculty/workspace', requireAuth, requireRole('FACULTY'), async (request, response) => {
  try {
    await ensureFacultyLearningTables()
    const [coursesResult, studentsResult, assignmentsResult] = await Promise.all([
      pool.query(`SELECT c.id, c.name FROM faculty_courses fc JOIN courses c ON c.id=fc.course_id WHERE fc.faculty_id=$1 ORDER BY c.name`, [request.auth.sub]),
      pool.query(`
        SELECT DISTINCT u.id::text AS id, u.name, u.email, COALESCE(reg.location, 'Not provided') AS location, c.id AS course_id, c.name AS course_name
        FROM faculty_courses fc JOIN courses c ON c.id=fc.course_id
        JOIN users u ON u.course_id=c.id OR EXISTS (
          SELECT 1 FROM registration enrolled WHERE enrolled.course_id=c.id AND LOWER(enrolled.email)=LOWER(u.email)
        )
        LEFT JOIN registration reg ON reg.course_id=c.id AND LOWER(reg.email)=LOWER(u.email)
        JOIN roles role ON role.id=u.role_id AND role.name='STUDENT'
        WHERE fc.faculty_id=$1 ORDER BY u.name, c.name
      `, [request.auth.sub]),
      pool.query(`
        SELECT a.id::text AS id, a.title, a.description, a.assigned_date, a.due_date,
          c.id AS course_id, c.name AS course_name,
          COALESCE(json_agg(json_build_object('id', u.id::text, 'name', u.name, 'email', u.email)) FILTER (WHERE u.id IS NOT NULL), '[]') AS students
        FROM assignments a JOIN courses c ON c.id=a.course_id
        LEFT JOIN student_assignments sa ON sa.assignment_id=a.id
        LEFT JOIN users u ON u.id=sa.student_id
        WHERE a.faculty_id=$1 GROUP BY a.id, c.id, c.name ORDER BY a.assigned_date DESC, a.id DESC
      `, [request.auth.sub]),
    ])
    return response.json({ courses: coursesResult.rows, students: studentsResult.rows, assignments: assignmentsResult.rows })
  } catch {
    console.error('Faculty workspace data is temporarily unavailable.')
    return response.status(503).json({ message: 'Faculty workspace is temporarily unavailable. Please try again.' })
  }
})

app.post('/api/faculty/students', requireAuth, requireRole('FACULTY'), async (request, response) => {
  const body = request.body && typeof request.body === 'object' && !Array.isArray(request.body) ? request.body : {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const location = typeof body.location === 'string' ? body.location.trim() : ''
  const courseId = typeof body.courseId === 'string' ? body.courseId.trim() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !location || location.length > 120 || !courseId) {
    return response.status(400).json({ message: 'Enter a valid name, email, location, and course.' })
  }
  let client
  try {
    await ensureFacultyLearningTables()
    const assignment = await pool.query('SELECT 1 FROM faculty_courses WHERE faculty_id=$1 AND course_id=$2', [request.auth.sub, courseId])
    if (!assignment.rowCount) return response.status(403).json({ message: 'You can add learners only to your assigned courses.' })
    client = await pool.connect()
    await client.query('BEGIN')
    const enrolled = await client.query('SELECT 1 FROM registration WHERE LOWER(email)=$1 AND course_id=$2 LIMIT 1', [email, courseId])
    if (enrolled.rowCount) {
      await client.query('ROLLBACK')
      return response.status(409).json({ message: 'This student is already enrolled in the selected course.' })
    }
    let student = (await client.query(
      `SELECT u.id::text AS id, u.name, u.email, role.name AS role FROM users u JOIN roles role ON role.id=u.role_id WHERE LOWER(u.email)=$1`, [email],
    )).rows[0]
    if (student && student.role !== 'STUDENT') {
      await client.query('ROLLBACK')
      return response.status(409).json({ message: 'That email is already assigned to a non-student account.' })
    }
    if (!student) {
      const strongPassword = password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)
      if (!strongPassword) {
        await client.query('ROLLBACK')
        return response.status(400).json({ message: 'For a new student account, set a 12+ character password with uppercase, lowercase, a number, and a symbol.' })
      }
      const passwordHash = await hashPassword(password)
      const created = await client.query(
        `INSERT INTO users (name,email,password_hash,role_id,course_id,status)
         SELECT $1,$2,$3,id,$4,'ACTIVE' FROM roles WHERE name='STUDENT'
         RETURNING id::text AS id, name, email`, [name, email, passwordHash, courseId],
      )
      student = created.rows[0]
    }
    await client.query('INSERT INTO registration (name,email,course_id,location) VALUES ($1,$2,$3,$4)', [name, email, courseId, location])
    await client.query('COMMIT')
    return response.status(201).json({ message: 'Student added to your course.', student: { ...student, courseId } })
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {})
    if (error.code === '23505') return response.status(409).json({ message: 'This student is already enrolled in the selected course.' })
    console.error('Faculty student enrollment is temporarily unavailable.')
    return response.status(503).json({ message: 'Could not add the student. Please try again.' })
  } finally { client?.release() }
})

app.post('/api/faculty/assignments', requireAuth, requireRole('FACULTY'), async (request, response) => {
  const body = request.body && typeof request.body === 'object' && !Array.isArray(request.body) ? request.body : {}
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const courseId = typeof body.courseId === 'string' ? body.courseId.trim() : ''
  const assignedDate = body.assignedDate
  const dueDate = body.dueDate
  const studentIds = Array.isArray(body.studentIds) ? [...new Set(body.studentIds.filter((id) => /^\d+$/.test(String(id))).map(String))] : []
  if (!title || title.length > 160 || !description || description.length > 3000 || !courseId || !validDateOnly(assignedDate) || !validDateOnly(dueDate) || dueDate < assignedDate || !studentIds.length) {
    return response.status(400).json({ message: 'Enter a title, description, valid dates, course, and at least one student.' })
  }
  let client
  try {
    await ensureFacultyLearningTables()
    const courseAccess = await pool.query('SELECT 1 FROM faculty_courses WHERE faculty_id=$1 AND course_id=$2', [request.auth.sub, courseId])
    if (!courseAccess.rowCount) return response.status(403).json({ message: 'You can create assignments only for your assigned courses.' })
    client = await pool.connect()
    await client.query('BEGIN')
    const eligible = await client.query(
      `SELECT DISTINCT u.id::text AS id FROM users u JOIN roles r ON r.id=u.role_id AND r.name='STUDENT'
       WHERE u.id=ANY($2::bigint[]) AND (u.course_id=$1 OR EXISTS (
         SELECT 1 FROM registration reg WHERE reg.course_id=$1 AND LOWER(reg.email)=LOWER(u.email)
       ))`, [courseId, studentIds],
    )
    if (eligible.rowCount !== studentIds.length) {
      await client.query('ROLLBACK')
      return response.status(422).json({ message: 'Choose students currently enrolled in this course.' })
    }
    const created = await client.query(
      `INSERT INTO assignments (faculty_id,course_id,title,description,assigned_date,due_date)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id::text AS id`, [request.auth.sub, courseId, title, description, assignedDate, dueDate],
    )
    for (const studentId of studentIds) await client.query('INSERT INTO student_assignments (assignment_id,student_id) VALUES ($1,$2)', [created.rows[0].id, studentId])
    await client.query('COMMIT')
    return response.status(201).json({ message: 'Assignment created and assigned to the selected students.', id: created.rows[0].id })
  } catch {
    if (client) await client.query('ROLLBACK').catch(() => {})
    console.error('Faculty assignment creation is temporarily unavailable.')
    return response.status(503).json({ message: 'Could not create the assignment. Please try again.' })
  } finally { client?.release() }
})

app.patch('/api/faculty/assignments/:assignmentId', requireAuth, requireRole('FACULTY'), async (request, response) => {
  const { title, description, assignedDate, dueDate } = request.body || {}
  const cleanTitle = typeof title === 'string' ? title.trim() : ''
  const cleanDescription = typeof description === 'string' ? description.trim() : ''
  if (!/^\d+$/.test(request.params.assignmentId) || !cleanTitle || cleanTitle.length > 160 || !cleanDescription || cleanDescription.length > 3000 || !validDateOnly(assignedDate) || !validDateOnly(dueDate) || dueDate < assignedDate) {
    return response.status(400).json({ message: 'Enter valid assignment details and dates.' })
  }
  try {
    await ensureFacultyLearningTables()
    const result = await pool.query(
      `UPDATE assignments SET title=$1, description=$2, assigned_date=$3, due_date=$4
       WHERE id=$5 AND faculty_id=$6 RETURNING id::text AS id`,
      [cleanTitle, cleanDescription, assignedDate, dueDate, request.params.assignmentId, request.auth.sub],
    )
    if (!result.rowCount) return response.status(404).json({ message: 'Assignment not found in your workspace.' })
    return response.json({ message: 'Assignment updated.' })
  } catch {
    return response.status(503).json({ message: 'Could not update the assignment. Please try again.' })
  }
})

app.delete('/api/faculty/assignments/:assignmentId', requireAuth, requireRole('FACULTY'), async (request, response) => {
  if (!/^\d+$/.test(request.params.assignmentId)) return response.status(400).json({ message: 'Invalid assignment.' })
  try {
    await ensureFacultyLearningTables()
    const result = await pool.query('DELETE FROM assignments WHERE id=$1 AND faculty_id=$2', [request.params.assignmentId, request.auth.sub])
    if (!result.rowCount) return response.status(404).json({ message: 'Assignment not found in your workspace.' })
    return response.status(204).end()
  } catch {
    return response.status(503).json({ message: 'Could not delete the assignment. Please try again.' })
  }
})

async function hashPassword(password) {
  const salt = randomBytes(16)
  const derived = await scrypt(password, salt, 64)
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derived).toString('base64url')}`
}

async function verifyPassword(password, stored) {
  const [algorithm, saltText, hashText] = String(stored || '').split('$')
  if (algorithm !== 'scrypt' || !saltText || !hashText) return false
  const expected = Buffer.from(hashText, 'base64url')
  const actual = Buffer.from(await scrypt(password, Buffer.from(saltText, 'base64url'), expected.length))
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

app.post('/api/auth/signup', async (request, response) => {
  const input = request.body && typeof request.body === 'object' && !Array.isArray(request.body) ? request.body : {}
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  const role = typeof input.role === 'string' ? input.role.toUpperCase() : ''
  const courseId = typeof input.courseId === 'string' ? input.courseId.trim() : ''
  const remarks = typeof input.remarks === 'string' ? input.remarks.trim() : ''
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || role !== 'STUDENT' || !courseId || remarks.length > 500 || password.length < 12 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return response.status(400).json({ message: 'Please check the required fields and password requirements.' })
  }
  try {
    const courses = JSON.parse(await readFile(catalogPath, 'utf8'))
    if (!Array.isArray(courses) || !courses.some((course) => course.id === courseId)) return response.status(422).json({ message: 'Choose a course from the available course list.' })
    await ensureAuthTables()
    const passwordHash = await hashPassword(password)
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role_id, course_id, remarks)
       SELECT $1, $2, $3, id, $4, $5 FROM roles WHERE name = 'STUDENT'`,
      [name, email, passwordHash, courseId, remarks || null],
    )
    return response.status(201).json({ message: 'Student account created. You can now sign in.' })
  } catch (error) {
    if (error.code === '23505') return response.status(409).json({ message: 'An account with this email already exists.' })
    console.error('Account signup is temporarily unavailable.')
    return response.status(503).json({ message: 'Account creation is temporarily unavailable. Please try again shortly.' })
  }
})

app.post('/api/auth/login', async (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  const role = typeof request.body?.role === 'string' ? request.body.role.toUpperCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || !['ADMIN', 'FACULTY', 'STUDENT'].includes(role)) {
    return response.status(400).json({ message: 'Enter a valid email, password, and user type.' })
  }
  try {
    await ensureAuthTables()
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.password_hash, u.status, r.name AS role
       FROM users u JOIN roles r ON r.id = u.role_id WHERE LOWER(u.email) = $1 LIMIT 1`, [email],
    )
    const user = rows[0]
    const passwordMatches = user ? await verifyPassword(password, user.password_hash) : false
    if (!passwordMatches || user.status !== 'ACTIVE' || user.role !== role) return response.status(401).json({ message: 'Email, password, or user type is incorrect.' })
    const token = createAccessToken(user)
    return response.json({ token, user: { id: String(user.id), name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    if (error.message === 'Authentication signing key is not configured.') return response.status(503).json({ message: 'Sign in is not configured on this server yet.' })
    console.error('Authentication is temporarily unavailable.')
    return response.status(503).json({ message: 'Sign in is temporarily unavailable. Please try again shortly.' })
  }
})

let schemaReady
async function ensureRegistrationTable() {
  if (!schemaReady) {
    schemaReady = pool.query(`
      CREATE TABLE IF NOT EXISTS registration (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        course_id TEXT NOT NULL,
        location TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT registration_email_course_unique UNIQUE (email, course_id)
      )
    `).catch((error) => {
      schemaReady = undefined
      throw error
    })
  }
  return schemaReady
}

function validateRegistration(body) {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {}
  const values = {
    name: typeof input.name === 'string' ? input.name.trim() : '',
    email: typeof input.email === 'string' ? input.email.trim().toLowerCase() : '',
    courseId: typeof input.courseId === 'string' ? input.courseId.trim() : '',
    location: typeof input.location === 'string' ? input.location.trim() : '',
  }
  const fieldErrors = {}
  if (!values.name) fieldErrors.name = 'Name is required.'
  else if (values.name.length > 120) fieldErrors.name = 'Name must be 120 characters or fewer.'
  if (!values.email) fieldErrors.email = 'Email is required.'
  else if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) fieldErrors.email = 'Enter a valid email address.'
  if (!values.courseId) fieldErrors.courseId = 'Choose a course.'
  else if (values.courseId.length > 100) fieldErrors.courseId = 'Choose a valid course.'
  if (!values.location) fieldErrors.location = 'Location is required.'
  else if (values.location.length > 120) fieldErrors.location = 'Location must be 120 characters or fewer.'
  return { values, fieldErrors }
}

app.get('/api/courses', async (_request, response) => {
  try {
    const catalog = await readFile(catalogPath, 'utf8')
    response.type('application/json').send(catalog)
  } catch (error) {
    console.error('Unable to read the course catalog:', error)
    response.status(500).json({ message: 'The course catalog is temporarily unavailable.' })
  }
})

app.post('/api/registrations', async (request, response) => {
  const { values, fieldErrors } = validateRegistration(request.body)
  if (Object.keys(fieldErrors).length) {
    return response.status(400).json({ message: 'Please correct the highlighted fields.', fieldErrors })
  }

  try {
    const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
    if (!Array.isArray(catalog) || !catalog.some((course) => course.id === values.courseId)) {
      return response.status(422).json({
        message: 'That course is not available. Please choose a course from the list.',
        fieldErrors: { courseId: 'Choose an available course.' },
      })
    }

    await ensureRegistrationTable()
    const existing = await pool.query(
      'SELECT 1 FROM registration WHERE email = $1 AND course_id = $2 LIMIT 1',
      [values.email, values.courseId],
    )
    if (existing.rowCount) {
      return response.status(409).json({ message: 'You are already registered for this course.' })
    }

    await pool.query(
      'INSERT INTO registration (name, email, course_id, location) VALUES ($1, $2, $3, $4)',
      [values.name, values.email, values.courseId, values.location],
    )
    return response.status(201).json({ message: 'Registration completed successfully.' })
  } catch (error) {
    if (error.code === '23505') {
      return response.status(409).json({ message: 'You are already registered for this course.' })
    }
    console.error('Registration service unavailable; verify database configuration and availability.')
    return response.status(503).json({ message: 'Registration is temporarily unavailable. Please try again shortly.' })
  }
})

app.get('/api/dashboard', async (_request, response) => {
  try {
    await ensureRegistrationTable()
    const [totalResult, coursesResult, locationsResult] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS admissions FROM registration'),
      pool.query('SELECT course_id, COUNT(*)::int AS admissions FROM registration GROUP BY course_id ORDER BY admissions DESC, course_id ASC'),
      pool.query('SELECT MIN(BTRIM(location)) AS location, COUNT(*)::int AS admissions FROM registration GROUP BY LOWER(BTRIM(location)) ORDER BY admissions DESC, location ASC'),
    ])
    let courseCatalog = []
    try {
      courseCatalog = JSON.parse(await readFile(catalogPath, 'utf8'))
    } catch {
      // The dashboard can still show stable course IDs if catalog labels are unavailable.
    }
    const courseNames = new Map(courseCatalog.map((course) => [course.id, course.name]))
    const courseAdmissions = coursesResult.rows.map((row) => ({
      courseId: row.course_id,
      courseName: courseNames.get(row.course_id) || row.course_id,
      admissions: Number(row.admissions),
    }))
    const locationAdmissions = locationsResult.rows.map((row) => ({
      location: row.location,
      admissions: Number(row.admissions),
    }))

    return response.json({
      totalAdmissions: Number(totalResult.rows[0].admissions),
      courseAdmissions,
      locationAdmissions,
      lastUpdated: new Date().toISOString(),
    })
  } catch {
    console.error('Dashboard data is unavailable; verify database availability.')
    return response.status(503).json({ message: 'Dashboard data is temporarily unavailable. Please try again.' })
  }
})

app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.too.large' || error instanceof SyntaxError) {
    return response.status(400).json({ message: 'Please check the submitted information and try again.' })
  }
  console.error('Request could not be processed.')
  return response.status(500).json({ message: 'Something went wrong. Please try again.' })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`Courses API listening at http://127.0.0.1:${port}/api/courses`)
  ensureFacultyLearningTables().catch(() => {
    console.warn('LMS database initialization failed; registration and role-based learning APIs will be unavailable until PostgreSQL is configured.')
  })
})
