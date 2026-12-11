import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { getAuthSession } from './authSession.js'
import './chatbot.css'

const welcome = {
  id: 'welcome',
  role: 'assistant',
  content: 'Hi! I can help you find answers in the LMS requirements document. I’ll say when something isn’t covered there.',
}
const suggestions = [
  'What are the MVP must-have features?',
  'What decisions are still open?',
  'What are the release gates?',
]

function safeHref(value) {
  try {
    const parsed = new URL(value)
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? parsed.href : null
  } catch {
    return null
  }
}

function inline(text, keyPrefix) {
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g
  const parts = []
  let last = 0
  let match
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    if (match[2]) {
      const href = safeHref(match[3])
      parts.push(href ? <a key={`${keyPrefix}-${match.index}`} href={href} target="_blank" rel="noreferrer">{match[2]}</a> : match[2])
    } else if (match[4]) parts.push(<strong key={`${keyPrefix}-${match.index}`}>{match[4]}</strong>)
    else if (match[5]) parts.push(<em key={`${keyPrefix}-${match.index}`}>{match[5]}</em>)
    else parts.push(<code key={`${keyPrefix}-${match.index}`}>{match[6]}</code>)
    last = pattern.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

function Markdown({ text }) {
  const lines = String(text || '').split('\n')
  const blocks = []
  let index = 0
  while (index < lines.length) {
    const current = lines[index].trim()
    if (!current) { index += 1; continue }
    if (current.startsWith('|') && lines[index + 1]?.trim().startsWith('|')) {
      const rows = []
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        const cells = lines[index].trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())
        if (!cells.every((cell) => /^:?-{3,}:?$/.test(cell))) rows.push(cells)
        index += 1
      }
      if (rows.length) blocks.push(<div className="chatbot-table-wrap" key={`table-${index}`}><table><thead><tr>{rows[0].map((cell, cellIndex) => <th scope="col" key={cellIndex}>{inline(cell, `th-${cellIndex}`)}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, rowIndex) => <tr key={rowIndex}>{rows[0].map((_, cellIndex) => <td key={cellIndex}>{inline(row[cellIndex] || '', `td-${rowIndex}-${cellIndex}`)}</td>)}</tr>)}</tbody></table></div>)
      continue
    }
    const heading = current.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      const Tag = `h${heading[1].length + 2}`
      blocks.push(<Tag key={`heading-${index}`}>{inline(heading[2], `heading-${index}`)}</Tag>)
      index += 1
      continue
    }
    const listMatch = current.match(/^([-*]|\d+[.)])\s+(.+)$/)
    if (listMatch) {
      const ordered = /^\d/.test(listMatch[1])
      const items = []
      while (index < lines.length) {
        const item = lines[index].trim().match(/^([-*]|\d+[.)])\s+(.+)$/)
        if (!item || /^\d/.test(item[1]) !== ordered) break
        items.push(item[2])
        index += 1
      }
      const Tag = ordered ? 'ol' : 'ul'
      blocks.push(<Tag key={`list-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inline(item, `list-${index}-${itemIndex}`)}</li>)}</Tag>)
      continue
    }
    const paragraph = [current]
    index += 1
    while (index < lines.length && lines[index].trim() && !/^(#{1,3}\s|[-*]\s|\d+[.)]\s|\|)/.test(lines[index].trim())) {
      paragraph.push(lines[index].trim())
      index += 1
    }
    blocks.push(<p key={`paragraph-${index}`}>{inline(paragraph.join(' '), `paragraph-${index}`)}</p>)
  }
  return <div className="chatbot-markdown">{blocks}</div>
}

function ChatBot() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([welcome])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const conversationRef = useRef(null)
  const inputRef = useRef(null)
  const launcherRef = useRef(null)
  const shouldScrollRef = useRef(true)

  useEffect(() => {
    if (shouldScrollRef.current && conversationRef.current) conversationRef.current.scrollTop = conversationRef.current.scrollHeight
  }, [messages, busy])

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus()
  }, [open, minimized])

  const submitQuestion = async (value, retryId = null) => {
    const question = value.trim()
    if (!question || busy) return
    setNotice('')
    setBusy(true)
    const questionId = retryId ? null : `${Date.now()}-user`
    const responseId = retryId || `${Date.now()}-assistant`
    setMessages((current) => retryId
      ? current.map((message) => message.id === retryId ? { ...message, kind: 'loading', content: '', retryText: question } : message)
      : [...current, { id: questionId, role: 'user', content: question }, { id: responseId, role: 'assistant', kind: 'loading', content: '', retryText: question }])
    if (!retryId) setDraft('')

    try {
      const session = getAuthSession()
      if (!session?.token) throw new Error('Sign in to ask questions about the LMS requirements.')
      const { data } = await axios.post('/api/chat', { message: question }, {
        headers: { Authorization: `Bearer ${session.token}` },
        timeout: 25000,
      })
      setMessages((current) => current.map((message) => message.id === responseId
        ? { ...message, kind: 'answer', content: data.answer, sources: data.sources || [] }
        : message))
    } catch (error) {
      const message = error.message === 'Sign in to ask questions about the LMS requirements.'
        ? error.message
        : error.response?.data?.message || 'The assistant is temporarily unavailable. Please try again.'
      setMessages((current) => current.map((item) => item.id === responseId
        ? { ...item, kind: 'error', content: message, retryText: question }
        : item))
    } finally {
      setBusy(false)
      window.setTimeout(() => inputRef.current?.focus(), 0)
    }
  }

  const clearChat = () => {
    if (busy) return
    if (!window.confirm('Clear this conversation?')) return
    setMessages([welcome])
    setNotice('Conversation cleared.')
    inputRef.current?.focus()
  }

  const closeChat = () => {
    setOpen(false)
    setMinimized(false)
    window.setTimeout(() => launcherRef.current?.focus(), 0)
  }

  return (
    <div className="chatbot" aria-live="off">
      {open && !minimized && (
        <section className="chatbot-panel" role="dialog" aria-label="LMS requirements assistant" aria-modal="false">
          <header className="chatbot-header">
            <div className="chatbot-header__identity"><span className="chatbot-avatar" aria-hidden="true">A</span><span><strong>Learning assistant</strong><small>Answers from LMS requirements</small></span></div>
            <div className="chatbot-header__actions">
              <button type="button" aria-label="Minimize chat" title="Minimize" onClick={() => { setMinimized(true); launcherRef.current?.focus() }}>−</button>
              <button type="button" aria-label="Close chat" title="Close" onClick={closeChat}>×</button>
            </div>
          </header>
          <div className="chatbot-conversation" ref={conversationRef} onScroll={(event) => { const el = event.currentTarget; shouldScrollRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80 }} aria-label="Chat conversation">
            {messages.map((message) => (
              <article className={`chatbot-message chatbot-message--${message.role}${message.kind ? ` chatbot-message--${message.kind}` : ''}`} key={message.id}>
                {message.kind === 'loading' ? <p role="status"><span className="chatbot-typing"><i /><i /><i /></span><span className="sr-only">Assistant is responding</span></p> : <Markdown text={message.content} />}
                {message.sources?.length > 0 && <p className="chatbot-sources">Source: {message.sources.map((source) => `${source.document}, p. ${source.page}`).join('; ')}</p>}
                {message.kind === 'error' && message.retryText && <button type="button" className="chatbot-retry" onClick={() => submitQuestion(message.retryText, message.id)}>Retry</button>}
              </article>
            ))}
          </div>
          <div className="chatbot-suggestions" aria-label="Suggested questions">
            {suggestions.map((suggestion) => <button type="button" key={suggestion} disabled={busy} onClick={() => submitQuestion(suggestion)}>{suggestion}</button>)}
          </div>
          <form className="chatbot-composer" onSubmit={(event) => { event.preventDefault(); submitQuestion(draft) }}>
            <label className="sr-only" htmlFor="chatbot-message">Ask about LMS requirements</label>
            <textarea id="chatbot-message" ref={inputRef} rows="1" maxLength="1000" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about the LMS requirements…" disabled={busy} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submitQuestion(draft) } }} />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">{busy ? <span className="chatbot-send-spinner" /> : <span aria-hidden="true">↑</span>}</button>
          </form>
          <footer className="chatbot-footer"><span role="status">{notice || (busy ? 'Searching the requirements…' : 'Responses are grounded in approved PDFs.')}</span><button type="button" onClick={clearChat} disabled={busy} aria-label="Clear chat conversation">Clear chat</button></footer>
        </section>
      )}
      <button ref={launcherRef} type="button" className="chatbot-launcher" aria-label={open && minimized ? 'Restore chat' : 'Open LMS requirements assistant'} aria-expanded={open && !minimized} onClick={() => { if (open && minimized) setMinimized(false); else setOpen((value) => !value) }}>
        <span aria-hidden="true">{open && minimized ? '↑' : '✦'}</span><span className="chatbot-launcher__label">{open && minimized ? 'Chat' : 'Ask LMS'}</span>
      </button>
    </div>
  )
}

export default ChatBot
