import { useMemo, useState } from 'react'
import './catalog.css'
import './catalog-enhancements.css'
import { useEffect } from 'react'
import axios from 'axios'
import { courseValue, formatCoursePrice } from './courseUtils.js'

export default function Catalog() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('All')
  const [price, setPrice] = useState('All')
  const levels = useMemo(() => [...new Set(courses.map((course) => course.difficultyLevel).filter(Boolean))], [courses])
  const results = useMemo(() => {
    const search = query.trim().toLowerCase()
    return courses.filter((course) => {
      const matchesSearch = !search || [course.name, course.description, ...(course.modules ?? [])]
        .some((value) => value?.toLowerCase().includes(search))
      const matchesLevel = level === 'All' || course.difficultyLevel === level
      const matchesPrice = price === 'All' || (price === 'Free' ? course.price === 0 : course.price > 0)
      return matchesSearch && matchesLevel && matchesPrice
    })
  }, [courses, level, price, query])

  useEffect(() => {
    let isCurrent = true

    axios.get('/api/courses')
      .then((response) => {
        if (isCurrent) setCourses(Array.isArray(response.data) ? response.data : [])
      })
      .catch(() => {
        if (isCurrent) {
          setCourses([])
          setError('We could not load the course catalog. Check your connection and try again.')
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false)
      })

    return () => { isCurrent = false }
  }, [reloadKey])

  const retry = () => {
    setLoading(true)
    setError('')
    setReloadKey((key) => key + 1)
  }
  const clearFilters = () => { setQuery(''); setLevel('All'); setPrice('All') }

  return <main className="catalog-page">
    <header className="catalog-header"><a className="catalog-brand" href="#home">Aster<sup>®</sup></a><a href="#home">← Back to home</a></header>
    <section className="catalog-intro"><p className="catalog-kicker">THE COURSE CATALOG</p><h1>Find your next <em>beginning.</em></h1><p>Explore ideas, build new skills, and learn at your own pace.</p><p className="catalog-notice">Illustrative courses and prices. Availability and pricing have not yet been confirmed.</p></section>
    <section className="catalog-content" aria-labelledby="catalog-title">
      <div className="catalog-heading"><div><p className="catalog-kicker">EXPLORE THE COLLECTION</p><h2 id="catalog-title">A little room to grow.</h2></div><p aria-live="polite">{results.length} {results.length === 1 ? 'course' : 'courses'}</p></div>
      <div className="catalog-filters">
        <label>Search courses<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by course or module" /></label>
        <label>Difficulty<select value={level} onChange={(event) => setLevel(event.target.value)}><option>All</option>{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Price<select value={price} onChange={e => setPrice(e.target.value)}><option>All</option><option>Free</option><option>Paid</option></select></label>
      </div>
      {loading ? <div className="catalog-state" role="status"><span className="loading-spinner" /> Loading courses…</div>
        : error ? <div className="catalog-state catalog-state--error" role="alert"><p>{error}</p><button type="button" onClick={retry}>Try again</button></div>
          : results.length ? <div className="catalog-grid">{results.map((course, index) => <article className="catalog-card" key={course.id}><div className={`catalog-art catalog-art--${index % 3}`} aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span></div><div className="catalog-card-body"><p className="catalog-card-category">ILLUSTRATIVE COURSE</p><h3>{course.name}</h3><p>{courseValue(course.description)}</p><dl className="catalog-card-facts"><div><dt>Duration</dt><dd>{courseValue(course.duration)}</dd></div><div><dt>Difficulty</dt><dd>{courseValue(course.difficultyLevel)}</dd></div></dl><strong>{formatCoursePrice(course)}</strong><details className="catalog-card-modules"><summary>Course modules <span>({course.modules?.length ?? 0})</span></summary><ul>{(course.modules ?? []).map((module) => <li key={module}>{module}</li>)}</ul></details></div></article>)}</div>
            : <div className="catalog-empty" role="status"><h3>{courses.length ? 'No courses found' : 'No courses available'}</h3><p>{courses.length ? 'Try a different search or change your filters.' : 'The course catalog is currently empty.'}</p>{courses.length > 0 && <button type="button" onClick={clearFilters}>Clear filters</button>}</div>}
    </section>
    <footer className="catalog-footer"><span>Aster Learning</span><a href="#home">Return to home ↑</a></footer>
  </main>
}
