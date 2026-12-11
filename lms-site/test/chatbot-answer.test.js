import test from 'node:test'
import assert from 'node:assert/strict'
import { answerFromPassages, findRelevantPassages } from '../chatbot-answer.js'

test('returns matching PDF sentences with page numbers, ranked by query overlap', () => {
  const passages = findRelevantPassages('What are the release gates?', [
    { page: 2, text: 'Registration supports course enrollment. Password reset is available to all users.' },
    { page: 5, text: 'Release gates require all Must requirements to pass end-to-end tests. Payment sandbox and failure scenarios must pass before launch.' },
  ])

  assert.equal(passages[0].page, 5)
  assert.match(passages[0].text, /Release gates require all Must requirements/)
  assert.match(answerFromPassages(passages), /\*\*Page 5:\*\*/)
})

test('returns no evidence for a query that does not match the document', () => {
  assert.deepEqual(findRelevantPassages('What is the moon policy?', [
    { page: 1, text: 'The platform provides course registration and sign in.' },
  ]), [])
  assert.match(answerFromPassages([]), /couldn’t find that information/i)
})

test('ignores stop-word-only queries and caps returned evidence at five passages', () => {
  const pages = Array.from({ length: 8 }, (_, index) => ({
    page: index + 1,
    text: `Course enrollment is supported for learners. Course enrollment policy ${index + 1} is documented here.`,
  }))

  assert.deepEqual(findRelevantPassages('what is it?', pages), [])
  assert.equal(findRelevantPassages('course enrollment policy', pages).length, 5)
})
