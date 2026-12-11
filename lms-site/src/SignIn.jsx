import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import './signin.css'
import { clearAuthSession, getAuthSession, setAuthSession } from './authSession.js'

const emptySignup = { name: '', email: '', password: '', role: 'STUDENT', courseId: '', remarks: '' }
const roles = [{ value: 'STUDENT', label: 'Student' }, { value: 'FACULTY', label: 'Faculty' }, { value: 'ADMIN', label: 'Admin' }]

function SignIn({ mode = 'login' }) {
  const [view, setView] = useState(mode === 'signup' ? 'signup' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState('STUDENT')
  const [signup, setSignup] = useState(emptySignup)
  const [courses, setCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    let active = true
    axios.get('/api/courses').then(({ data }) => {
      if (active) setCourses(Array.isArray(data) ? data : [])
    }).catch(() => {
      if (active) setMessage({ type: 'error', text: 'Course options are unavailable. Please try again later.' })
    }).finally(() => { if (active) setCoursesLoading(false) })
    return () => { active = false }
  }, [])

  const switchView = (next) => {
    setView(next)
    setMessage(null)
    window.location.hash = next === 'signup' ? 'signup' : 'signin'
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setBusy(true); setMessage(null); setPassword('')
    try {
      const { data } = await axios.post('/api/auth/login', { email, password, role })
      setAuthSession({ token: data.token, user: data.user })
      window.location.hash = `${data.user.role.toLowerCase()}-dashboard`
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'We could not sign you in right now. Please try again.' })
    } finally { setBusy(false) }
  }

  const handleSignup = async (event) => {
    event.preventDefault()
    setBusy(true); setMessage(null)
    try {
      const { data } = await axios.post('/api/auth/signup', { ...signup, role: signup.role })
      setMessage({ type: 'success', text: data.message })
      setEmail(signup.email)
      setSignup(emptySignup)
      switchView('login')
      setMessage({ type: 'success', text: 'Your Student account is ready. Sign in to continue.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'We could not create the account. Please try again.' })
    } finally { setBusy(false) }
  }

  const updateSignup = (event) => setSignup((current) => ({ ...current, [event.target.name]: event.target.value }))
  const passwordStrong = signup.password.length >= 12 && /[A-Z]/.test(signup.password) && /[a-z]/.test(signup.password) && /\d/.test(signup.password) && /[^A-Za-z0-9]/.test(signup.password)

  return (
    <main className="auth-page">
      <header className="auth-header"><a className="brand" href="#home">Aster<span>®</span></a><a className="auth-back" href="#home">← Back to learning</a></header>
      <section className="auth-layout" aria-labelledby="auth-title">
        <div className="auth-story"><p className="eyebrow">ASTER LEARNING · YOUR NEXT CHAPTER</p><h1 id="auth-title">A little closer<br />to <em>what’s next.</em></h1><p>Pick up where your curiosity left off. Your learning space is waiting.</p><span className="auth-story__note">LEARN WITH INTENTION&nbsp; · &nbsp;ASTER 2026</span></div>
        <div className="auth-card">
          <div className="auth-card__heading"><p className="eyebrow">{view === 'login' ? 'WELCOME BACK' : 'BEGIN YOUR JOURNEY'}</p><h2>{view === 'login' ? 'Sign in' : 'Create your account'}</h2><p>{view === 'login' ? 'Enter your details to continue learning.' : 'Student accounts are created instantly. Faculty and Admin access is provisioned by an administrator.'}</p></div>
          <form onSubmit={view === 'login' ? handleLogin : handleSignup}>
            {view === 'login' ? <>
              <div className="auth-field"><label htmlFor="login-email">Email</label><input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} /></div>
              <div className="auth-field"><label htmlFor="login-password">Password</label><div className="auth-password"><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div></div>
              <div className="auth-field"><label htmlFor="login-role">User type</label><select id="login-role" value={role} onChange={(event) => setRole(event.target.value)} required>{roles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
            </> : <>
              <div className="auth-field"><label htmlFor="signup-name">Name</label><input id="signup-name" name="name" autoComplete="name" value={signup.name} onChange={updateSignup} required maxLength={120} /></div>
              <div className="auth-field"><label htmlFor="signup-email">Email</label><input id="signup-email" name="email" type="email" autoComplete="email" value={signup.email} onChange={updateSignup} required maxLength={254} /></div>
              <div className="auth-field"><label htmlFor="signup-password">Password</label><div className="auth-password"><input id="signup-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={signup.password} onChange={updateSignup} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div><span className={`auth-hint ${passwordStrong ? 'auth-hint--valid' : ''}`}>Use 12+ characters with uppercase, lowercase, a number, and a symbol.</span></div>
              <div className="auth-field"><label htmlFor="signup-role">User type</label><select id="signup-role" name="role" value={signup.role} onChange={updateSignup} required><option value="STUDENT">Student</option><option value="FACULTY" disabled>Faculty — administrator approval required</option><option value="ADMIN" disabled>Admin — administrator approval required</option></select></div>
              <div className="auth-field"><label htmlFor="signup-course">Course</label><select id="signup-course" name="courseId" value={signup.courseId} onChange={updateSignup} required disabled={coursesLoading}><option value="">{coursesLoading ? 'Loading courses…' : 'Choose a course'}</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></div>
              <div className="auth-field"><label htmlFor="signup-remarks">Remarks <span>(optional)</span></label><textarea id="signup-remarks" name="remarks" value={signup.remarks} onChange={updateSignup} rows="3" maxLength={500} /></div>
            </>}
            {message && <p className={`auth-message auth-message--${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</p>}
            <button className="auth-submit" type="submit" disabled={busy || (view === 'signup' && !passwordStrong)}>{busy ? <><span className="loading-spinner" /> Please wait…</> : view === 'login' ? 'Sign in' : 'Create Student account'}<span aria-hidden="true">↗</span></button>
          </form>
          <p className="auth-switch">{view === 'login' ? <>New user? <button type="button" onClick={() => switchView('signup')}>Sign Up</button></> : <>Already have an account? <button type="button" onClick={() => switchView('login')}>Sign in</button></>}</p>
          {view === 'signup' && <p className="auth-approval">Admin and Faculty accounts can only be created or approved by an authorized administrator.</p>}
        </div>
      </section>
      <footer className="auth-footer"><span>© 2026 Aster Learning</span><a href="#contact">Need help? Contact us</a></footer>
    </main>
  )
}

export default SignIn

function FacultyWorkspace({ token }) {
  const today = new Date().toISOString().slice(0, 10)
  const [data, setData] = useState({ courses: [], students: [], assignments: [], loading: true, error: '' })
  const [studentForm, setStudentForm] = useState({ name: '', email: '', location: '', courseId: '', password: '' })
  const [assignmentForm, setAssignmentForm] = useState({ title: '', description: '', courseId: '', assignedDate: today, dueDate: today, studentIds: [] })
  const [savingStudent, setSavingStudent] = useState(false)
  const [savingAssignment, setSavingAssignment] = useState(false)
  const [notice, setNotice] = useState(null)
  const [editingId, setEditingId] = useState('')
  const [editValues, setEditValues] = useState({ title: '', description: '', assignedDate: '', dueDate: '' })

  const loadWorkspace = useCallback(async () => {
    setData((current) => ({ ...current, loading: true, error: '' }))
    try {
      const { data: response } = await axios.get('/api/faculty/workspace', { headers: { Authorization: `Bearer ${token}` } })
      setData({ ...response, loading: false, error: '' })
    } catch (error) {
      setData((current) => ({ ...current, loading: false, error: error.response?.data?.message || 'Could not load your teaching workspace.' }))
    }
  }, [token])
  useEffect(() => { loadWorkspace() }, [loadWorkspace])

  const studentsForAssignmentCourse = data.students.filter((student) => student.course_id === assignmentForm.courseId)
  const toggleAssignmentStudent = (studentId) => setAssignmentForm((current) => ({ ...current, studentIds: current.studentIds.includes(studentId) ? current.studentIds.filter((id) => id !== studentId) : [...current.studentIds, studentId] }))

  const addStudent = async (event) => {
    event.preventDefault()
    setSavingStudent(true); setNotice(null)
    try {
      const { data: response } = await axios.post('/api/faculty/students', studentForm, { headers: { Authorization: `Bearer ${token}` } })
      setStudentForm({ name: '', email: '', location: '', courseId: '', password: '' })
      setNotice({ type: 'success', text: response.message })
      await loadWorkspace()
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.message || 'Could not add this student. Try again.' })
    } finally { setSavingStudent(false) }
  }

  const saveAssignment = async (event) => {
    event.preventDefault()
    setSavingAssignment(true); setNotice(null)
    try {
      const { data: response } = await axios.post('/api/faculty/assignments', assignmentForm, { headers: { Authorization: `Bearer ${token}` } })
      setAssignmentForm({ title: '', description: '', courseId: '', assignedDate: today, dueDate: today, studentIds: [] })
      setNotice({ type: 'success', text: response.message })
      await loadWorkspace()
    } catch (error) {
      setNotice({ type: 'error', text: error.response?.data?.message || 'Could not save this assignment. Try again.' })
    } finally { setSavingAssignment(false) }
  }

  const beginEdit = (assignment) => {
    setEditingId(assignment.id)
    setEditValues({ title: assignment.title, description: assignment.description, assignedDate: String(assignment.assigned_date).slice(0, 10), dueDate: String(assignment.due_date).slice(0, 10) })
  }
  const updateAssignment = async (event, id) => {
    event.preventDefault(); setNotice(null)
    try {
      const { data: response } = await axios.patch(`/api/faculty/assignments/${id}`, editValues, { headers: { Authorization: `Bearer ${token}` } })
      setEditingId(''); setNotice({ type: 'success', text: response.message }); await loadWorkspace()
    } catch (error) { setNotice({ type: 'error', text: error.response?.data?.message || 'Could not update the assignment.' }) }
  }
  const deleteAssignment = async (id) => {
    setNotice(null)
    try {
      await axios.delete(`/api/faculty/assignments/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      setNotice({ type: 'success', text: 'Assignment deleted.' }); await loadWorkspace()
    } catch (error) { setNotice({ type: 'error', text: error.response?.data?.message || 'Could not delete the assignment.' }) }
  }

  if (data.loading && !data.courses.length) return <div className="faculty-workspace-state" role="status"><span className="loading-spinner" /> Loading your courses and students…</div>
  if (data.error && !data.courses.length) return <div className="faculty-workspace-state faculty-workspace-state--error" role="alert"><p>{data.error}</p><button type="button" className="auth-refresh" onClick={loadWorkspace}>Try again</button></div>

  return <div className="faculty-workspace">
    {data.error && <p className="auth-message auth-message--error" role="alert">{data.error}</p>}
    {notice && <p className={`auth-message auth-message--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</p>}
    <section className="faculty-admin" aria-labelledby="faculty-students-title">
      <div className="faculty-admin__heading"><div><p className="eyebrow">YOUR COURSES</p><h2 id="faculty-students-title">Students</h2><p className="faculty-section-intro">Add learners to courses assigned to you. Existing student accounts keep their current password.</p></div><button className="auth-refresh" type="button" onClick={loadWorkspace} disabled={data.loading}>{data.loading ? 'Refreshing…' : 'Refresh'}</button></div>
      <form className="faculty-form" onSubmit={addStudent}>
        <div className="auth-field"><label htmlFor="student-name">Student name</label><input id="student-name" value={studentForm.name} onChange={(event) => setStudentForm((current) => ({ ...current, name: event.target.value }))} maxLength={120} required /></div>
        <div className="auth-field"><label htmlFor="student-email">Student email</label><input id="student-email" type="email" value={studentForm.email} onChange={(event) => setStudentForm((current) => ({ ...current, email: event.target.value }))} maxLength={254} required /></div>
        <div className="auth-field"><label htmlFor="student-location">Location</label><input id="student-location" value={studentForm.location} onChange={(event) => setStudentForm((current) => ({ ...current, location: event.target.value }))} maxLength={120} required /></div>
        <div className="auth-field"><label htmlFor="student-course">Course</label><select id="student-course" value={studentForm.courseId} onChange={(event) => setStudentForm((current) => ({ ...current, courseId: event.target.value }))} required><option value="">Choose your course</option>{data.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></div>
        <div className="auth-field faculty-form__full"><label htmlFor="student-password">Temporary password <span>(only required for a new account)</span></label><input id="student-password" type="password" autoComplete="new-password" value={studentForm.password} onChange={(event) => setStudentForm((current) => ({ ...current, password: event.target.value }))} minLength={12} /><span className="auth-hint">For a new student account, use 12+ characters with uppercase, lowercase, a number, and a symbol.</span></div>
        <button className="auth-submit faculty-form__full" disabled={savingStudent || !data.courses.length}>{savingStudent ? 'Adding student…' : 'Add student to course'}</button>
      </form>
      <div className="faculty-list"><h3>Enrolled students</h3>{data.students.length ? <div className="faculty-table-wrap"><table><thead><tr><th>Student</th><th>Email</th><th>Course</th><th>Location</th></tr></thead><tbody>{data.students.map((student) => <tr key={`${student.id}-${student.course_id}`}><td>{student.name}</td><td>{student.email}</td><td>{student.course_name}</td><td>{student.location}</td></tr>)}</tbody></table></div> : <p>No students are enrolled in your courses yet.</p>}</div>
    </section>

    <section className="faculty-admin" aria-labelledby="faculty-assignments-title">
      <div className="faculty-admin__heading"><div><p className="eyebrow">PLAN & SHARE</p><h2 id="faculty-assignments-title">Assignments</h2><p className="faculty-section-intro">Create work for students enrolled in one of your assigned courses.</p></div></div>
      <form className="faculty-form" onSubmit={saveAssignment}>
        <div className="auth-field"><label htmlFor="assignment-title">Assignment title</label><input id="assignment-title" value={assignmentForm.title} onChange={(event) => setAssignmentForm((current) => ({ ...current, title: event.target.value }))} maxLength={160} required /></div>
        <div className="auth-field"><label htmlFor="assignment-course">Course</label><select id="assignment-course" value={assignmentForm.courseId} onChange={(event) => setAssignmentForm((current) => ({ ...current, courseId: event.target.value, studentIds: [] }))} required><option value="">Choose a course</option>{data.courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></div>
        <div className="auth-field faculty-form__full"><label htmlFor="assignment-description">Description</label><textarea id="assignment-description" value={assignmentForm.description} onChange={(event) => setAssignmentForm((current) => ({ ...current, description: event.target.value }))} maxLength={3000} rows="3" required /></div>
        <div className="auth-field"><label htmlFor="assignment-assigned-date">Assigned date</label><input id="assignment-assigned-date" type="date" value={assignmentForm.assignedDate} onChange={(event) => setAssignmentForm((current) => ({ ...current, assignedDate: event.target.value }))} required /></div>
        <div className="auth-field"><label htmlFor="assignment-due-date">Due date</label><input id="assignment-due-date" type="date" value={assignmentForm.dueDate} min={assignmentForm.assignedDate} onChange={(event) => setAssignmentForm((current) => ({ ...current, dueDate: event.target.value }))} required /></div>
        <fieldset className="faculty-course-picker"><legend>Assign to students</legend>{!assignmentForm.courseId ? <p>Select a course to see its enrolled students.</p> : studentsForAssignmentCourse.length ? studentsForAssignmentCourse.map((student) => <label key={student.id}><input type="checkbox" checked={assignmentForm.studentIds.includes(student.id)} onChange={() => toggleAssignmentStudent(student.id)} />{student.name}</label>) : <p>No enrolled student accounts are available for this course yet.</p>}</fieldset>
        <button className="auth-submit faculty-form__full" disabled={savingAssignment || !assignmentForm.studentIds.length}>{savingAssignment ? 'Saving assignment…' : 'Create and assign'}</button>
      </form>
      <div className="faculty-list"><h3>Your assignments</h3>{data.assignments.length ? <div className="faculty-assignment-list">{data.assignments.map((assignment) => <article className="faculty-assignment" key={assignment.id}>
        {editingId === assignment.id ? <form className="faculty-form faculty-form--edit" onSubmit={(event) => updateAssignment(event, assignment.id)}><div className="auth-field"><label htmlFor={`edit-title-${assignment.id}`}>Title</label><input id={`edit-title-${assignment.id}`} value={editValues.title} onChange={(event) => setEditValues((current) => ({ ...current, title: event.target.value }))} required maxLength={160} /></div><div className="auth-field"><label htmlFor={`edit-assigned-${assignment.id}`}>Assigned date</label><input id={`edit-assigned-${assignment.id}`} type="date" value={editValues.assignedDate} onChange={(event) => setEditValues((current) => ({ ...current, assignedDate: event.target.value }))} required /></div><div className="auth-field faculty-form__full"><label htmlFor={`edit-description-${assignment.id}`}>Description</label><textarea id={`edit-description-${assignment.id}`} value={editValues.description} onChange={(event) => setEditValues((current) => ({ ...current, description: event.target.value }))} rows="3" required maxLength={3000} /></div><div className="auth-field"><label htmlFor={`edit-due-${assignment.id}`}>Due date</label><input id={`edit-due-${assignment.id}`} type="date" min={editValues.assignedDate} value={editValues.dueDate} onChange={(event) => setEditValues((current) => ({ ...current, dueDate: event.target.value }))} required /></div><div className="faculty-assignment__actions"><button type="submit" className="auth-refresh">Save changes</button><button type="button" className="auth-refresh" onClick={() => setEditingId('')}>Cancel</button></div></form> : <><div className="faculty-assignment__top"><div><p className="eyebrow">{assignment.course_name}</p><h4>{assignment.title}</h4></div><div className="faculty-assignment__actions"><button type="button" className="auth-refresh" onClick={() => beginEdit(assignment)}>Edit</button><button type="button" className="auth-refresh" onClick={() => deleteAssignment(assignment.id)}>Delete</button></div></div><p className="faculty-assignment__description">{assignment.description}</p><p className="faculty-assignment__dates">Assigned {String(assignment.assigned_date).slice(0, 10)} · Due {String(assignment.due_date).slice(0, 10)}</p><p className="faculty-assignment__students">Assigned to: {assignment.students.map((student) => student.name).join(', ') || 'No students'}</p></>}
      </article>)}</div> : <p>No assignments created yet.</p>}</div>
    </section>
  </div>
}

export function AuthDashboard({ role }) {
  const session = getAuthSession()
  const [facultyState, setFacultyState] = useState({ faculty: [], courses: [], loading: role === 'admin', error: '', message: '' })
  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', password: '', courseIds: [] })
  const [savingFaculty, setSavingFaculty] = useState(false)
  const [showFacultyPassword, setShowFacultyPassword] = useState(false)
  const loadFaculty = useCallback(async () => {
    if (role !== 'admin' || !session?.token) return
    setFacultyState((current) => ({ ...current, loading: true, error: '' }))
    try {
      const { data } = await axios.get('/api/admin/faculty', { headers: { Authorization: `Bearer ${session.token}` } })
      setFacultyState({ faculty: data.faculty, courses: data.courses, loading: false, error: '', message: '' })
    } catch (error) {
      setFacultyState((current) => ({ ...current, loading: false, error: error.response?.data?.message || 'Could not load faculty. Try again.' }))
    }
  }, [role, session?.token])
  useEffect(() => { loadFaculty() }, [loadFaculty])
  const allowed = session?.user?.role?.toLowerCase() === role
  if (!allowed) {
    if (session) clearAuthSession()
    return <SignIn />
  }
  const dashboardNames = { admin: 'Admin workspace', faculty: 'Faculty workspace', student: 'Your learning space' }
  const descriptions = {
    admin: 'Manage course offerings, faculty assignments, and account approvals from your administration workspace.',
    faculty: 'Your assigned courses, enrolled learners, and teaching assignments belong here.',
    student: 'Your enrolled courses and assignments will appear in your learning space.',
  }
  const logout = async () => {
    try { await axios.post('/api/auth/logout', {}, { headers: { Authorization: `Bearer ${session.token}` } }) } catch { /* Clear the client session even if the API cannot be reached. */ }
    clearAuthSession()
    window.location.hash = 'home'
  }
  const submitFaculty = async (event) => {
    event.preventDefault()
    setSavingFaculty(true)
    setFacultyState((current) => ({ ...current, error: '', message: '' }))
    try {
      await axios.post('/api/admin/faculty', facultyForm, { headers: { Authorization: `Bearer ${session.token}` } })
      setFacultyForm({ name: '', email: '', password: '', courseIds: [] })
      setFacultyState((current) => ({ ...current, message: 'Faculty account created and course assignments saved.' }))
      await loadFaculty()
    } catch (error) {
      setFacultyState((current) => ({ ...current, error: error.response?.data?.message || 'Could not create the faculty account. Try again.' }))
    } finally { setSavingFaculty(false) }
  }
  const toggleFacultyCourse = (courseId) => setFacultyForm((current) => ({ ...current, courseIds: current.courseIds.includes(courseId) ? current.courseIds.filter((id) => id !== courseId) : [...current.courseIds, courseId] }))
  return <main className="auth-page"><header className="auth-header"><a className="brand" href="#home">Aster<span>®</span></a><button className="auth-logout" type="button" onClick={logout}>Sign out</button></header><section className="role-dashboard"><p className="eyebrow">ASTER LEARNING · {session.user.role}</p><h1>{dashboardNames[role]}</h1><p>Welcome, {session.user.name}.</p>{role === 'faculty' ? <FacultyWorkspace token={session.token} /> : role === 'admin' ? <section className="faculty-admin" aria-labelledby="faculty-admin-title"><div className="faculty-admin__heading"><div><p className="eyebrow">TEAM & TEACHING</p><h2 id="faculty-admin-title">Faculty and course assignments</h2></div><button className="auth-refresh" type="button" onClick={loadFaculty} disabled={facultyState.loading}>{facultyState.loading ? 'Refreshing…' : 'Refresh'}</button></div><form className="faculty-form" onSubmit={submitFaculty}><div className="auth-field"><label htmlFor="faculty-name">Faculty name</label><input id="faculty-name" required maxLength={120} value={facultyForm.name} onChange={(event) => setFacultyForm((current) => ({ ...current, name: event.target.value }))} /></div><div className="auth-field"><label htmlFor="faculty-email">Faculty email</label><input id="faculty-email" type="email" required maxLength={254} value={facultyForm.email} onChange={(event) => setFacultyForm((current) => ({ ...current, email: event.target.value }))} /></div><div className="auth-field"><label htmlFor="faculty-password">Temporary password</label><div className="auth-password"><input id="faculty-password" type={showFacultyPassword ? 'text' : 'password'} required minLength={12} value={facultyForm.password} onChange={(event) => setFacultyForm((current) => ({ ...current, password: event.target.value }))} /><button type="button" onClick={() => setShowFacultyPassword(!showFacultyPassword)} aria-label={showFacultyPassword ? 'Hide password' : 'Show password'}>{showFacultyPassword ? 'Hide' : 'Show'}</button></div><span className="auth-hint">12+ characters with uppercase, lowercase, a number, and a symbol.</span></div><fieldset className="faculty-course-picker"><legend>Assign courses</legend>{facultyState.courses.length ? facultyState.courses.map((course) => <label key={course.id}><input type="checkbox" checked={facultyForm.courseIds.includes(course.id)} onChange={() => toggleFacultyCourse(course.id)} />{course.name}</label>) : <p>{facultyState.loading ? 'Loading courses…' : 'No courses are available.'}</p>}</fieldset>{facultyState.error && <p className="auth-message auth-message--error" role="alert">{facultyState.error}</p>}{facultyState.message && <p className="auth-message auth-message--success" role="status">{facultyState.message}</p>}<button className="auth-submit" disabled={savingFaculty || facultyState.courses.length === 0}>{savingFaculty ? 'Creating faculty…' : 'Create faculty account'}</button></form><div className="faculty-list"><h3>Faculty directory</h3>{facultyState.loading ? <p role="status"><span className="loading-spinner" /> Loading faculty…</p> : facultyState.error && !facultyState.faculty.length ? <p>{facultyState.error}</p> : facultyState.faculty.length ? <div className="faculty-table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Courses</th><th>Status</th></tr></thead><tbody>{facultyState.faculty.map((person) => <tr key={person.id}><td>{person.name}</td><td>{person.email}</td><td>{person.courses.map((course) => course.name).join(', ') || 'Unassigned'}</td><td>{person.status}</td></tr>)}</tbody></table></div> : <p>No faculty accounts yet. Create one above and assign courses.</p>}</div></section> : <div className="role-dashboard__card"><h2>Your next steps</h2><p>{descriptions[role]}</p><a href="#courses">Explore courses <span aria-hidden="true">↗</span></a></div>}</section><footer className="auth-footer"><span>© 2026 Aster Learning</span><a href="#contact">Need help? Contact us</a></footer></main>
}
