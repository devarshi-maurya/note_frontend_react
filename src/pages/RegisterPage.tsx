import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Icon } from '../components/Icon'
import { useAuth } from '../context/useAuth'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(' ')
    if (message) return message
    if (error.request) return 'Could not reach the server. Check that the API is running and try again.'
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await register(name.trim(), email.trim(), password)
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" to="/register"><span className="brand-mark"><Icon name="note" /></span>daybook</Link>
        <div className="aside-copy">
          <p className="eyebrow">Your thoughts, in good company</p>
          <h2>Start with a blank page.</h2>
          <p>A private, simple place to collect ideas and make sense of the busy bits of everyday life.</p>
        </div>
        <div className="aside-footer">A little more clarity, every day.</div>
      </aside>
      <section className="auth-content-wrap">
        <div className="auth-content">
          <Link className="brand auth-mobile-brand" to="/register"><span className="brand-mark"><Icon name="note" /></span>daybook</Link>
          <p className="eyebrow">Get started</p>
          <h1>Create your account</h1>
          <p className="auth-subtitle">Your personal notes are only a few details away.</p>
          {error && <div className="alert" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Your name</label>
              <input
                autoComplete="name"
                className="form-control"
                id="name"
                onChange={(event) => setName(event.target.value)}
                placeholder="Alex Morgan"
                required
                type="text"
                value={name}
              />
            </div>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                className="form-control"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input
                autoComplete="new-password"
                className="form-control"
                id="password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}"
                placeholder="Create a strong password"
                required
                type="password"
                value={password}
              />
            </div>
            <p className="password-hint">Use at least 8 characters, including uppercase, lowercase, a number and a symbol.</p>
            <button className="button auth-submit" disabled={submitting} type="submit">
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="auth-bottom">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </section>
    </main>
  )
}
