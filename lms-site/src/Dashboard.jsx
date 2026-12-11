import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import './dashboard.css'

const palette = ['#cf705e', '#54889a', '#be9854', '#718b72', '#8376a7', '#d285a0']

function MetricCard({ label, value, note, tone, loading }) {
  return (
    <article className={`dashboard-metric dashboard-metric--${tone}`}>
      <p>{label}</p>
      {loading ? <span className="dashboard-skeleton" aria-label="Loading metric" /> : <strong>{value}</strong>}
      <span className="dashboard-metric__note">{note}</span>
    </article>
  )
}

function BarChart({ title, description, items, labelField, emptyMessage }) {
  const maxAdmissions = Math.max(...items.map((item) => item.admissions), 1)

  return (
    <section className="dashboard-chart" aria-label={title}>
      <div className="dashboard-chart__heading">
        <div><p className="eyebrow">ADMISSIONS BREAKDOWN</p><h2>{title}</h2></div>
        <span className="dashboard-chart__count">{items.length} {items.length === 1 ? 'category' : 'categories'}</span>
      </div>
      <p className="dashboard-chart__description">{description}</p>
      <div className="dashboard-legend"><span className="dashboard-legend__swatch" /> Admissions</div>
      {items.length === 0 ? (
        <p className="dashboard-chart__empty">{emptyMessage}</p>
      ) : (
        <div className="dashboard-bars" role="list" aria-label={`${title} bars`}>
          {items.map((item, index) => {
            const label = item[labelField]
            const width = Math.max((item.admissions / maxAdmissions) * 100, 3)
            return (
              <div className="dashboard-bar-row" role="listitem" key={label}>
                <span className="dashboard-bar-row__label" title={label}>{label}</span>
                <div className="dashboard-bar-track">
                  <span
                    className="dashboard-bar"
                    style={{ width: `${width}%`, '--bar-color': palette[index % palette.length] }}
                    role="img"
                    tabIndex={0}
                    aria-label={`${label}: ${item.admissions} ${item.admissions === 1 ? 'admission' : 'admissions'}`}
                    title={`${label}: ${item.admissions} ${item.admissions === 1 ? 'admission' : 'admissions'}`}
                    data-tooltip={`${item.admissions} ${item.admissions === 1 ? 'admission' : 'admissions'}`}
                  />
                </div>
                <strong className="dashboard-bar-row__value">{item.admissions}</strong>
              </div>
            )
          })}
        </div>
      )}
      <div className="dashboard-chart__axis"><span>0</span><span>Admissions</span><span>{maxAdmissions}</span></div>
    </section>
  )
}

function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    axios.get('/api/dashboard')
      .then(({ data: result }) => { if (active) setData(result) })
      .catch(() => {
        if (active) {
          setData(null)
          setError('We couldn’t retrieve admission data. Check the connection and try again.')
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadKey])

  const refreshDashboard = () => {
    setLoading(true)
    setError('')
    setReloadKey((key) => key + 1)
  }

  const courseLeaders = useMemo(() => {
    const courses = data?.courseAdmissions ?? []
    const highest = courses[0]?.admissions
    return highest ? courses.filter((course) => course.admissions === highest) : []
  }, [data])
  const locationLeaders = useMemo(() => {
    const locations = data?.locationAdmissions ?? []
    const highest = locations[0]?.admissions
    return highest ? locations.filter((location) => location.admissions === highest) : []
  }, [data])
  const updatedLabel = data?.lastUpdated
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(data.lastUpdated))
    : 'Waiting for data'
  const hasAdmissions = Boolean(data?.totalAdmissions)

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <a className="dashboard-brand" href="#home">Aster<span>®</span></a>
        <a className="dashboard-back" href="#home">← Back to home</a>
      </header>
      <section className="dashboard-content" aria-labelledby="dashboard-title">
        <div className="dashboard-title-row">
          <div>
            <p className="eyebrow">ASTER LEARNING&nbsp; / &nbsp;OVERVIEW</p>
            <h1 id="dashboard-title">Admissions <em>dashboard.</em></h1>
            <p className="dashboard-subtitle">A live view of learners finding their next chapter.</p>
          </div>
          <button className="dashboard-refresh" type="button" onClick={refreshDashboard} disabled={loading}>
            {loading ? <span className="loading-spinner" aria-hidden="true" /> : <span aria-hidden="true">↻</span>}
            {loading ? 'Updating' : 'Refresh data'}
          </button>
        </div>
        <div className="dashboard-meta"><span><i aria-hidden="true" /> POSTGRESQL&nbsp; / &nbsp;REGISTRATION</span><span aria-live="polite">Last updated {updatedLabel}</span></div>

        {error ? (
          <div className="dashboard-state dashboard-state--error" role="alert">
            <span className="dashboard-state__mark" aria-hidden="true">!</span>
            <div><h2>Dashboard unavailable</h2><p>{error}</p></div>
            <button type="button" onClick={refreshDashboard}>Try again</button>
          </div>
        ) : (
          <>
            <div className="dashboard-metrics" aria-label="Admission summary">
              <MetricCard label="Total admissions" value={data?.totalAdmissions ?? 0} note="All course registrations" tone="ink" loading={loading} />
              <MetricCard label="Courses represented" value={data?.courseAdmissions?.length ?? 0} note="With at least one learner" tone="blue" loading={loading} />
              <MetricCard label="Locations represented" value={data?.locationAdmissions?.length ?? 0} note="Across the learner community" tone="gold" loading={loading} />
              <MetricCard label="Leading course" value={courseLeaders.length ? courseLeaders.map((course) => course.courseName).join(', ') : '—'} note={courseLeaders.length ? `${courseLeaders[0].admissions} admissions${courseLeaders.length > 1 ? ' · tied lead' : ''}` : 'No admissions yet'} tone="coral" loading={loading} />
              <MetricCard label="Leading location" value={locationLeaders.length ? locationLeaders.map((location) => location.location).join(', ') : '—'} note={locationLeaders.length ? `${locationLeaders[0].admissions} admissions${locationLeaders.length > 1 ? ' · tied lead' : ''}` : 'No admissions yet'} tone="green" loading={loading} />
            </div>

            {hasAdmissions ? (
              <div className="dashboard-charts">
                <BarChart title="Course-wise admissions" description="Compare learner interest across the course collection." items={data.courseAdmissions} labelField="courseName" emptyMessage="Course data will appear here once learners register." />
                <BarChart title="Location-wise admissions" description="See where learners are joining from." items={data.locationAdmissions} labelField="location" emptyMessage="Location data will appear here once learners register." />
              </div>
            ) : !loading ? (
              <div className="dashboard-empty" role="status">
                <span className="dashboard-empty__ornament" aria-hidden="true">A</span>
                <p className="eyebrow">A FRESH BEGINNING</p>
                <h2>No admissions <em>just yet.</em></h2>
                <p>Once learners register for a course, their course and location insights will appear here.</p>
                <a href="#registration">Go to registration <span aria-hidden="true">↗</span></a>
              </div>
            ) : (
              <div className="dashboard-charts dashboard-charts--loading" aria-hidden="true"><div /><div /></div>
            )}
            <p className="dashboard-footnote">REGISTRATION DATA IS AGGREGATED FOR REPORTING&nbsp; · &nbsp;UPDATED ON REFRESH</p>
          </>
        )}
      </section>
      <footer className="dashboard-footer"><span>© 2026 Aster Learning</span><a href="#home">Back to home ↑</a></footer>
    </main>
  )
}

export default Dashboard
