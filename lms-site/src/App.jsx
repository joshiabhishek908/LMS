import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import './site.css'
import Catalog from './Catalog.jsx'
import Registration from './Registration.jsx'
import Dashboard from './Dashboard.jsx'
import SignIn, { AuthDashboard } from './SignIn.jsx'
import { formatCoursePrice } from './courseUtils.js'
import ChatBot from './ChatBot.jsx'
import { getSavedLanguage, languageOptions, translate } from './locales.js'

const navigation = [
  { key: 'navHome', href: '#home' },
  { key: 'navCourses', href: '#courses' },
  { key: 'navRegistration', href: '#registration' },
  { key: 'navExternalData', href: '#external-data' },
  { key: 'navContact', href: '#contact' },
]

const courseTones = ['rose', 'blue', 'sand']

function LanguageSelector({ language, onChange, t, mobile = false, menuOpen = true }) {
  return (
    <label className={`language-selector${mobile ? ' language-selector--mobile' : ''}`}>
      <span>{t('languageLabel')}</span>
      <select aria-label={t('languageSelect')} tabIndex={mobile && !menuOpen ? -1 : undefined} value={language} onChange={(event) => onChange(event.target.value)}>
        {languageOptions.map((option) => <option key={option.code} value={option.code}>{option.name}</option>)}
      </select>
    </label>
  )
}

function CoursesDropdown({ courses, loading, error, onRetry, t, mobile = false, menuOpen = true }) {
  const hiddenTabIndex = mobile && !menuOpen ? -1 : undefined

  return (
    <details
      className={`courses-nav${mobile ? ' courses-nav--mobile' : ''}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false
          event.currentTarget.querySelector('summary')?.focus()
        }
      }}
    >
      <summary className="courses-nav__trigger" tabIndex={hiddenTabIndex}>
        {t('navCourses')} <span className="courses-nav__chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="courses-nav__panel">
        <div className="courses-nav__panel-heading"><span>{t('courseCollection')}</span><span>{courses.length ? t('courseCount', { count: courses.length }) : t('catalog')}</span></div>
        {loading ? (
          <p className="courses-nav__state" role="status"><span className="loading-spinner" /> {t('loadingCourses')}</p>
        ) : error ? (
          <div className="courses-nav__state courses-nav__state--error" role="alert">
            <p>{t(error)}</p>
            <button type="button" tabIndex={hiddenTabIndex} onClick={onRetry}>{t('retry')}</button>
          </div>
        ) : courses.length === 0 ? (
          <p className="courses-nav__state" role="status">{t('noCourses')}</p>
        ) : courses.map((course) => (
          <details className="courses-nav__course" key={course.id}>
            <summary tabIndex={hiddenTabIndex}>
              <span>{course.name}</span>
              <strong>{formatCoursePrice(course)}</strong>
            </summary>
            <div className="courses-nav__course-details">
              <p>{course.description || t('toBeConfirmed')}</p>
              <dl className="courses-nav__facts">
                <div><dt>{t('duration')}</dt><dd>{course.duration || t('toBeConfirmed')}</dd></div>
                <div><dt>{t('difficulty')}</dt><dd>{course.difficultyLevel || t('toBeConfirmed')}</dd></div>
              </dl>
              <p className="courses-nav__modules-label">{t('courseModules')}</p>
              <ul>{(course.modules ?? []).map((module) => <li key={module}>{module}</li>)}</ul>
            </div>
          </details>
        ))}
      </div>
    </details>
  )
}

function App() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const updateHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])
  const [menuOpen, setMenuOpen] = useState(false)
  const [language, setLanguage] = useState(getSavedLanguage)
  const [localeChanging, setLocaleChanging] = useState(false)
  const previousLanguage = useRef(language)
  const [registered, setRegistered] = useState(false)
  const [contacted, setContacted] = useState(false)
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState('')
  const [usersReloadKey, setUsersReloadKey] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [courses, setCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [coursesError, setCoursesError] = useState('')
  const [coursesReloadKey, setCoursesReloadKey] = useState(0)

  const t = (key, values) => translate(language, key, values)

  useEffect(() => {
    try {
      window.localStorage.setItem('aster-learning-language', language)
    } catch {
      // Language switching remains available for this session when storage is disabled.
    }
    document.documentElement.lang = language
    if (previousLanguage.current === language) return undefined
    previousLanguage.current = language
    setLocaleChanging(true)
    const timeout = window.setTimeout(() => setLocaleChanging(false), 160)
    return () => window.clearTimeout(timeout)
  }, [language])

  const closeMenu = () => setMenuOpen(false)
  const reloadUsers = () => {
    setUsersLoading(true)
    setUsersError('')
    setUsersReloadKey((key) => key + 1)
  }
  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return users

    return users.filter((user) => [user.name, user.username, user.email, user.company?.name]
      .some((value) => value?.toLowerCase().includes(query)))
  }, [searchTerm, users])

  const reloadCourses = () => {
    setCoursesLoading(true)
    setCoursesError('')
    setCoursesReloadKey((key) => key + 1)
  }

  useEffect(() => {
    let isCurrent = true

    axios.get('/api/courses')
      .then((response) => {
        if (isCurrent) setCourses(Array.isArray(response.data) ? response.data : [])
      })
      .catch(() => {
        if (isCurrent) {
          setCourses([])
          setCoursesError('courseLoadError')
        }
      })
      .finally(() => {
        if (isCurrent) setCoursesLoading(false)
      })

    return () => { isCurrent = false }
  }, [coursesReloadKey])

  useEffect(() => {
    let isCurrent = true

    axios.get('https://jsonplaceholder.typicode.com/users')
      .then((response) => {
        if (isCurrent) setUsers(Array.isArray(response.data) ? response.data : [])
      })
      .catch(() => {
        if (isCurrent) {
          setUsers([])
          setUsersError('usersError')
        }
      })
      .finally(() => {
        if (isCurrent) setUsersLoading(false)
      })

    return () => { isCurrent = false }
  }, [usersReloadKey])

  if (hash === '#catalog') return <><Catalog /><ChatBot /></>
  if (hash === '#registration') return <><Registration /><ChatBot /></>
  if (hash === '#dashboard') return <><Dashboard /><ChatBot /></>
  if (hash === '#signin' || hash === '#signup') return <><SignIn mode={hash.slice(1)} /><ChatBot /></>
  if (['#admin-dashboard', '#faculty-dashboard', '#student-dashboard'].includes(hash)) return <><AuthDashboard role={hash.slice(1, -10)} /><ChatBot /></>

  return (
    <main className={`home-locale${localeChanging ? ' home-locale--changing' : ''}`}>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <video className="hero__video" autoPlay muted loop playsInline poster="/hero-poster.svg" aria-hidden="true">
          <source src="https://designerstephen.github.io/public-assets/videos/serene-art-hero.mp4" type="video/mp4" />
        </video>
        <div className="hero__wash" aria-hidden="true" />

        <header className="site-header">
          <a className="brand" href="#home" onClick={closeMenu} aria-label={t('homeAria')}>Aster<span>®</span></a>
          <nav className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label={t('findWay')}>
            {navigation.map((item) => item.key === 'navCourses' ? (
              <CoursesDropdown key={item.key} courses={courses} loading={coursesLoading} error={coursesError} onRetry={reloadCourses} t={t} />
            ) : (
              <a key={item.href} href={item.href} onClick={closeMenu}>{t(item.key)}</a>
            ))}
          </nav>
          <div className="header-actions"><LanguageSelector language={language} onChange={setLanguage} t={t} /><a className="pill pill--small header-cta" href="#signin">{t('signIn')} <span aria-hidden="true">↗</span></a></div>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            <span className="sr-only">{menuOpen ? t('menuClose') : t('menuOpen')}</span>
            <span /><span />
          </button>
        </header>
        <nav id="mobile-navigation" className={`mobile-nav ${menuOpen ? 'mobile-nav--open' : ''}`} aria-label={t('findWay')} aria-hidden={!menuOpen}>
          {navigation.map((item) => item.key === 'navCourses' ? (
            <CoursesDropdown key={item.key} courses={courses} loading={coursesLoading} error={coursesError} onRetry={reloadCourses} t={t} mobile menuOpen={menuOpen} />
          ) : (
            <a key={item.href} href={item.href} tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>{t(item.key)}<span aria-hidden="true">↗</span></a>
          ))}
          <div className="mobile-nav__actions"><LanguageSelector language={language} onChange={setLanguage} t={t} mobile menuOpen={menuOpen} /><a className="mobile-nav__signin" href="#signin" tabIndex={menuOpen ? 0 : -1} onClick={closeMenu}>{t('signIn')}<span aria-hidden="true">↗</span></a></div>
        </nav>

        <div className="hero__content">
          <p className="eyebrow hero__eyebrow">{t('heroEyebrow')}</p>
          <h1 id="hero-title">{t('heroTitle')}<br /><em>{t('heroTitleEmphasis')}</em></h1>
          <p className="hero__copy">{t('heroCopy')}</p>
          <a className="pill pill--hero" href="#courses">{t('exploreCourses')} <span aria-hidden="true">↗</span></a>
          <p className="hero__note">{t('heroNote')}</p>
        </div>
        <a className="hero__scroll" href="#courses"><span className="scroll-line" /> {t('scrollExplore')}</a>
        <span className="hero__edition">{t('heroEdition')}</span>
      </section>

      <section className="intro section-shell" aria-label={t('approachLabel')}>
        <p className="eyebrow">{t('learningIntention')}</p>
        <p className="intro__statement">{t('introFirst')} <em>{t('introEmphasis')}</em></p>
        <span className="intro__mark" aria-hidden="true">✳</span>
      </section>

      <section className="courses section-shell" id="courses" aria-labelledby="courses-title">
        <div className="section-heading">
          <div><p className="eyebrow">{t('coursesEyebrow')}</p><h2 id="courses-title">{t('coursesTitle')} <em>{t('coursesTitleEmphasis')}</em></h2></div>
          <p className="section-heading__note">{t('coursesNote')}</p>
        </div>
        {coursesLoading ? (
          <div className="courses-state" role="status"><span className="loading-spinner" /> {t('loadingCatalog')}</div>
        ) : coursesError ? (
          <div className="courses-state courses-state--error" role="alert"><p>{t(coursesError)}</p><button className="pill" type="button" onClick={reloadCourses}>{t('retry')} <span aria-hidden="true">↻</span></button></div>
        ) : courses.length === 0 ? (
          <p className="courses-state" role="status">{t('noAvailableCourses')}</p>
        ) : (
          <div className="course-grid">
            {courses.map((course, index) => (
              <article className="course-card" key={course.id} id={`course-${course.id}`}>
                <a className={`course-art course-art--${courseTones[index % courseTones.length]}`} href="#registration" aria-label={t('registerInterestFor', { course: course.name })}>
                  <span className="course-art__number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="course-art__shape" aria-hidden="true" />
                  <span className="course-art__arrow" aria-hidden="true">↗</span>
                  <span className="course-art__caption">{t('courseOverview')}</span>
                </a>
                <div className="course-card__meta"><span>{t('illustrativeCourse')}</span><span>{formatCoursePrice(course)}</span></div>
                <h3>{course.name}</h3>
                <p>{course.description || t('toBeConfirmed')}</p>
                <dl className="course-card__facts">
                  <div><dt>{t('duration')}</dt><dd>{course.duration || t('toBeConfirmed')}</dd></div>
                  <div><dt>{t('difficulty')}</dt><dd>{course.difficultyLevel || t('toBeConfirmed')}</dd></div>
                </dl>
                <details className="course-card__modules">
                  <summary>{t('exploreModules')} <span>({course.modules?.length ?? 0})</span></summary>
                  <ul>{(course.modules ?? []).map((module) => <li key={module}>{module}</li>)}</ul>
                </details>
              </article>
            ))}
          </div>
        )}
        <p><a className="pill" href="#catalog">{t('browseCatalog')} →</a></p>
        <div className="courses__footnote"><span className="footnote-dot" /> {t('courseFootnote')}</div>
      </section>

      <section className="external-data" id="external-data" aria-labelledby="external-data-title">
        <div className="section-shell">
          <div className="external-data__heading">
            <div>
              <p className="eyebrow">{t('externalEyebrow')}</p>
              <h2 id="external-data-title">{t('externalTitle')} <em>{t('externalTitleEmphasis')}</em></h2>
            </div>
            <p className="external-data__intro">{t('externalIntro')}</p>
          </div>
          <div className="external-data__statusline"><span className="api-dot" /> {t('externalData')} <span className="status-divider">/</span> {t('axiosGet')}</div>
          <div className="users-toolbar">
            <div className="users-toolbar__summary">
              <strong>{usersLoading ? t('updatingDirectory') : usersError ? t('directoryUnavailable') : t('profileCount', { shown: filteredUsers.length, total: users.length })}</strong>
              <span>{t('searchHint')}</span>
            </div>
            <label className="users-search">
              <span className="users-search__icon" aria-hidden="true">⌕</span>
              <span className="sr-only">{t('searchUsersLabel')}</span>
              <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder={t('searchPlaceholder')} />
              {searchTerm && <button type="button" onClick={() => setSearchTerm('')} aria-label={t('clearSearch')}>×</button>}
            </label>
          </div>
          {usersLoading ? (
            <div className="external-state" role="status"><span className="loading-spinner" /> {t('loadingUsers')}</div>
          ) : usersError ? (
            <div className="external-state external-state--error" role="alert"><p>{t(usersError)}</p><button className="pill" type="button" onClick={reloadUsers}>{t('retry')} <span aria-hidden="true">↻</span></button></div>
          ) : users.length === 0 ? (
            <p className="external-state" role="status">{t('noUserRecords')}</p>
          ) : filteredUsers.length === 0 ? (
            <p className="external-state" role="status">{t('noProfilesMatch', { query: searchTerm })}</p>
          ) : (
            <div className="users-table-wrap" role="region" aria-label={t('externalTable')} tabIndex={0}>
              <table className="users-table">
                <thead><tr><th scope="col">{t('profile')}</th><th scope="col">{t('emailAddress')}</th><th scope="col">{t('organization')}</th><th scope="col">{t('telephone')}</th></tr></thead>
                <tbody>{filteredUsers.map((user) => {
                  const initials = user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2)
                  return (
                    <tr key={user.id}>
                      <td data-label={t('profile')}>
                        <div className="user-profile">
                          <span className="user-avatar" aria-hidden="true">{initials}</span>
                          <span className="user-profile__text"><strong>{user.name}</strong><span>@{user.username}</span></span>
                        </div>
                      </td>
                      <td data-label={t('emailAddress')}><a href={`mailto:${user.email}`}>{user.email}</a></td>
                      <td data-label={t('organization')}>{user.company?.name ?? t('notProvided')}</td>
                      <td data-label={t('telephone')}>{user.phone}</td>
                    </tr>
                  )
                })}</tbody>
              </table>
            </div>
          )}
          <p className="external-data__source">{t('externalSource')}</p>
        </div>
      </section>

      <section className="manifesto" aria-label={t('manifestoLabel')}>
        <div className="manifesto__inner">
          <p className="eyebrow">{t('asterApproach')}</p>
          <p className="manifesto__quote">{t('learningQuote')}</p>
          <p className="manifesto__attribution">{t('noteCurious')}</p>
        </div>
        <span className="manifesto__ornament" aria-hidden="true">A</span>
      </section>

      <section className="join section-shell" id="newsletter" aria-labelledby="join-title">
        <div className="join__copy">
          <p className="eyebrow">{t('nextChapter')}</p>
          <h2 id="join-title">{t('startCuriosity')} <em>{t('curiosity')}</em></h2>
          <p>{t('joinCopy')}</p>
        </div>
        <form className="join-form" onSubmit={(event) => { event.preventDefault(); setRegistered(true) }}>
          <label htmlFor="join-email">{t('emailAddress')}</label>
          <div className="join-form__row"><input id="join-email" name="email" type="email" placeholder={t('emailPlaceholder')} required /><button className="pill" type="submit">{registered ? t('youreOnList') : t('registerInterest')} <span aria-hidden="true">↗</span></button></div>
          <p className="form-note" aria-live="polite">{registered ? t('joinSuccess') : t('joinTerms')}</p>
        </form>
      </section>

      <footer className="footer" id="contact">
        <div className="footer__top">
          <div className="footer__brand"><a className="brand" href="#home">Aster<span>®</span></a><p>{t('footerTagline')}</p></div>
          <div className="footer__links"><p className="eyebrow">{t('findWay')}</p>{navigation.map((item) => <a href={item.href} key={item.href}>{t(item.key)}<span aria-hidden="true">↗</span></a>)}<a href="#dashboard">{t('dashboard')}<span aria-hidden="true">↗</span></a></div>
          <form className="contact-form" onSubmit={(event) => { event.preventDefault(); setContacted(true) }}>
            <p className="eyebrow">{t('sayHello')}</p>
            <label htmlFor="contact-email">{t('contactPrompt')}</label>
            <div className="contact-form__row"><input id="contact-email" name="contact-email" type="email" placeholder={t('emailAddress')} required /><button type="submit" aria-label={t('sendContact')}>↗</button></div>
            <p className="form-note" aria-live="polite">{contacted ? t('contactSuccess') : t('contactDemo')}</p>
          </form>
        </div>
        <div className="footer__bottom"><span>{t('copyright')}</span><span>{t('footerTagline')}</span><a href="#home">{t('backToTop')} ↑</a></div>
      </footer>
      <ChatBot />
    </main>
  )
}

export default App
