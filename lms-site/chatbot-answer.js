const stopWords = new Set([
  'about', 'after', 'are', 'can', 'could', 'does', 'for', 'from', 'give', 'have',
  'into', 'is', 'it', 'me', 'please', 'show', 'tell', 'that', 'the', 'their',
  'there', 'this', 'what', 'when', 'where', 'which', 'who', 'why', 'with',
  'would', 'you', 'your', 'and', 'but', 'how', 'was', 'were', 'will', 'has',
  'had', 'not', 'all', 'any', 'its', 'our', 'they', 'them', 'then', 'than',
])

function termsFor(query) {
  return [...new Set(String(query || '').toLowerCase().match(/[a-z0-9]{3,}/g) || [])]
    .filter((term) => !stopWords.has(term))
}

function sentenceScore(sentence, terms) {
  const normalized = sentence.toLowerCase()
  return terms.reduce((score, term) => score + (normalized.match(new RegExp(`\\b${term}\\b`, 'g')) || []).length, 0)
}

function relevantExcerpt(sentence, terms) {
  if (sentence.length <= 900) return sentence
  const normalized = sentence.toLowerCase()
  const firstMatch = terms.map((term) => normalized.indexOf(term)).filter((index) => index >= 0).sort((a, b) => a - b)[0] || 0
  const start = Math.max(0, firstMatch - 240)
  const end = Math.min(sentence.length, start + 900)
  return `${start ? '…' : ''}${sentence.slice(start, end).trim()}${end < sentence.length ? '…' : ''}`
}

export function findRelevantPassages(query, pages, limit = 5) {
  const terms = termsFor(query)
  if (!terms.length || !Array.isArray(pages)) return []

  const candidates = pages.flatMap((page, pageIndex) => {
    const sentences = String(page.text || '').match(/[^.!?]+(?:[.!?]+|$)/g) || []
    return sentences.map((sentence) => {
      const text = sentence.trim()
      return { page: Number(page.page) || pageIndex + 1, text, score: sentenceScore(text, terms) }
    }).filter((passage) => passage.score > 0 && passage.text.length > 24)
  })

  const seen = new Set()
  return candidates
    .sort((left, right) => right.score - left.score || left.page - right.page)
    .filter((passage) => {
      const key = passage.text.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, Math.max(1, Math.min(Number(limit) || 5, 5)))
    .map(({ page, text, score }) => ({ page, text: relevantExcerpt(text, terms), score }))
}

export function answerFromPassages(passages) {
  if (!Array.isArray(passages) || passages.length === 0) {
    return 'I couldn’t find that information in the LMS requirements document. I won’t guess; try asking about a requirement or decision covered in the PRD.'
  }
  return `I found these matching details in LMSPrd.pdf:\n\n${passages.map((passage) => `- **Page ${passage.page}:** ${passage.text}`).join('\n')}`
}
