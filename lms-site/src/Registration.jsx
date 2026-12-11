import { useEffect, useState } from 'react'
import axios from 'axios'
import './registration.css'

const initialValues = { name: '', email: '', courseId: '', location: '' }

function Registration() {
  const [courses, setCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [coursesError, setCoursesError] = useState('')
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    axios.get('/api/courses')
      .then(({ data }) => {
        if (active) setCourses(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (active) setCoursesError('We could not load courses. Please try again.')
      })
      .finally(() => { if (active) setCoursesLoading(false) })
    return () => { active = false }
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setMessage(null)
  }

  const refreshCourses = async () => {
    setCoursesLoading(true)
    setCoursesError('')
    try {
      const { data } = await axios.get('/api/courses')
      setCourses(Array.isArray(data) ? data : [])
    } catch {
      setCoursesError('We could not load courses. Please try again.')
    } finally {
      setCoursesLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    for (const key of Object.keys(initialValues)) {
      if (!values[key].trim()) nextErrors[key] = 'This field is required.'
    }
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    setFieldErrors(nextErrors)
    setMessage(null)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      const { data } = await axios.post('/api/registrations', {
        name: values.name.trim(),
        email: values.email.trim(),
        courseId: values.courseId,
        location: values.location.trim(),
      })
      setMessage({ type: 'success', text: data.message })
      setValues(initialValues)
      setFieldErrors({})
    } catch (error) {
      const response = error.response
      if (response?.data?.fieldErrors) setFieldErrors(response.data.fieldErrors)
      setMessage({
        type: response?.status === 409 ? 'info' : 'error',
        text: response?.data?.message || 'We could not complete your registration. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const fieldProps = (name) => ({
    id: `registration-${name}`,
    name,
    value: values[name],
    onChange: updateField,
    'aria-invalid': Boolean(fieldErrors[name]),
    'aria-describedby': fieldErrors[name] ? `registration-${name}-error` : undefined,
  })

  return (
    <main className="registration-page">
      <header className="registration-header">
        <a className="registration-brand" href="#home">Aster<span>®</span></a>
        <a className="registration-back" href="#home">← Back to home</a>
      </header>
      <section className="registration-layout" aria-labelledby="registration-title">
        <div className="registration-intro">
          <p className="eyebrow">YOUR NEXT CHAPTER</p>
          <h1 id="registration-title">Make learning<br /><em>personal.</em></h1>
          <p>Tell us a little about yourself and choose the course you’d like to explore. We’ll take it from there.</p>
          <span className="registration-index">LEARN WITH INTENTION&nbsp; · &nbsp;ASTER 2026</span>
        </div>
        <form className="registration-card" onSubmit={handleSubmit} noValidate>
          <div className="registration-card__heading">
            <p className="eyebrow">LEARNER DETAILS</p>
            <h2>Registration</h2>
            <p>All fields are required.</p>
          </div>
          <div className="registration-fields">
            <div className="registration-field">
              <label htmlFor="registration-name">Full name</label>
              <input {...fieldProps('name')} type="text" autoComplete="name" maxLength="120" placeholder="Your name" />
              {fieldErrors.name && <span className="registration-field__error" id="registration-name-error">{fieldErrors.name}</span>}
            </div>
            <div className="registration-field">
              <label htmlFor="registration-email">Email address</label>
              <input {...fieldProps('email')} type="email" autoComplete="email" maxLength="254" placeholder="you@example.com" />
              {fieldErrors.email && <span className="registration-field__error" id="registration-email-error">{fieldErrors.email}</span>}
            </div>
            <div className="registration-field">
              <label htmlFor="registration-courseId">Course</label>
              <select {...fieldProps('courseId')} disabled={coursesLoading || Boolean(coursesError) || courses.length === 0}>
                <option value="">{coursesLoading ? 'Loading courses…' : coursesError ? 'Courses unavailable' : courses.length ? 'Choose a course' : 'No courses available'}</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}
              </select>
              {coursesError && <button className="registration-retry" type="button" onClick={refreshCourses}>Retry course list</button>}
              {fieldErrors.courseId && <span className="registration-field__error" id="registration-courseId-error">{fieldErrors.courseId}</span>}
            </div>
            <div className="registration-field">
              <label htmlFor="registration-location">Location</label>
              <input {...fieldProps('location')} type="text" autoComplete="address-level2" maxLength="120" placeholder="City or region" />
              {fieldErrors.location && <span className="registration-field__error" id="registration-location-error">{fieldErrors.location}</span>}
            </div>
          </div>
          {message && <p className={`registration-message registration-message--${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</p>}
          <button className="registration-submit" type="submit" disabled={submitting || coursesLoading || Boolean(coursesError) || courses.length === 0}>
            {submitting && <span className="loading-spinner" aria-hidden="true" />}
            {submitting ? 'Submitting…' : 'Complete registration'}
            {!submitting && <span aria-hidden="true">↗</span>}
          </button>
          <p className="registration-privacy">Your details are used only to manage your course registration.</p>
        </form>
      </section>
      <footer className="registration-footer"><span>© 2026 Aster Learning</span><a href="#contact">Need help? Contact us</a></footer>
    </main>
  )
}

export default Registration
