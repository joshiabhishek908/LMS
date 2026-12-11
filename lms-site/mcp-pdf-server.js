import { realpath, stat, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFParse } from 'pdf-parse'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod/v4'
import { findRelevantPassages } from './chatbot-answer.js'

const projectRoot = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const defaultPdf = path.join(projectRoot, 'LMSPrd.pdf')
const maxPdfBytes = 15 * 1024 * 1024
let cache

function allowedNames() {
  return (process.env.LMS_PDF_ALLOWED_FILES || 'LMSPrd.pdf').split(path.delimiter).map((name) => name.trim()).filter(Boolean)
}

async function readApprovedPdf() {
  const configuredPath = path.resolve(process.env.LMS_PDF_PATH || defaultPdf)
  if (!allowedNames().includes(path.basename(configuredPath))) throw new Error('The configured PDF is not on the approved document list.')

  const allowedDirectories = (process.env.LMS_PDF_ALLOWED_DIRS || projectRoot)
    .split(path.delimiter).map((directory) => path.resolve(directory.trim())).filter(Boolean)
  const [realFile, ...realDirectories] = await Promise.all([
    realpath(configuredPath),
    ...allowedDirectories.map((directory) => realpath(directory)),
  ])
  if (!realDirectories.some((directory) => realFile.startsWith(`${directory}${path.sep}`))) {
    throw new Error('The configured PDF is outside the approved document directories.')
  }

  const fileStat = await stat(realFile)
  if (!fileStat.isFile() || fileStat.size <= 0 || fileStat.size > maxPdfBytes) throw new Error('The approved PDF is empty or exceeds the size limit.')
  if (cache?.path === realFile && cache.mtime === fileStat.mtimeMs && cache.size === fileStat.size) return cache.pages

  const data = await readFile(realFile)
  if (data.subarray(0, 5).toString('ascii') !== '%PDF-') throw new Error('The approved document is not a valid PDF.')
  const parser = new PDFParse({ data })
  try {
    const result = await parser.getText()
    const pages = (result.pages || []).map((page, index) => ({
      page: page.num || index + 1,
      text: String(page.text || '').replace(/\s+/g, ' ').trim(),
    })).filter((page) => page.text)
    if (!pages.length) throw new Error('No readable text was found in the approved PDF.')
    cache = { path: realFile, mtime: fileStat.mtimeMs, size: fileStat.size, pages }
    return pages
  } finally {
    await parser.destroy()
  }
}

export function createPdfMcpServer() {
  const server = new McpServer({ name: 'lms-requirements-pdf', version: '1.0.0' })
  server.registerTool('search_lms_requirements', {
    description: 'Search the approved LMS requirements PDF and return short, page-numbered evidence passages. Never reads a path supplied by the caller.',
    inputSchema: { query: z.string().trim().min(3).max(500) },
  }, async ({ query }) => {
    try {
      const pages = await readApprovedPdf()
      const passages = findRelevantPassages(query, pages)
      return { content: [{ type: 'text', text: JSON.stringify({ document: path.basename(process.env.LMS_PDF_PATH || defaultPdf), passages }) }], structuredContent: { passages } }
    } catch {
      return { isError: true, content: [{ type: 'text', text: 'The approved LMS requirements PDF is unavailable or could not be read.' }] }
    }
  })
  return server
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createPdfMcpServer()
  await server.connect(new StdioServerTransport())
}
