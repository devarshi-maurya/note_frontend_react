import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { EmailInput } from '../components/EmailInput'
import { Icon } from '../components/Icon'
import { Input } from '../components/Input'
import { useAuth } from '../context/useAuth'
import { validateEmail, validateLoginPassword } from '../schemas/auth.schema'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(' ')
    if (message) return message
    if (error.request) return 'Could not reach the server. Check that the API is running and try again.'
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' })
  const [touched, setTouched] = useState({ email: false, password: false })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = {
      email: validateEmail(email),
      password: validateLoginPassword(password),
    }
    setFieldErrors(validationErrors)
    setTouched({ email: true, password: true })
    setError('')
    if (validationErrors.email || validationErrors.password) return

    setSubmitting(true)
    try {
      await login(email.trim(), password)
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
        <Link className="brand" to="/login"><span className="brand-mark"><Icon name="note" /></span>daybook</Link>
        <div className="aside-copy">
          <p className="eyebrow">A quieter kind of workspace</p>
          <h2>Make room for what matters.</h2>
          <p>Gather your thoughts, keep track of the little things, and come back to them whenever you need.</p>
        </div>
        <div className="aside-footer">A little more clarity, every day.</div>
      </aside>
      <section className="auth-content-wrap">
        <div className="auth-content">
          <Link className="brand auth-mobile-brand" to="/login"><span className="brand-mark"><Icon name="note" /></span>daybook</Link>
          <p className="eyebrow">Welcome back</p>
          <h1>Sign in to your space</h1>
          <p className="auth-subtitle">Pick up where you left off. Your notes are right where you left them.</p>
          {error && <div className="alert" role="alert">{error}</div>}
          <form noValidate onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <EmailInput
                autoComplete="email"
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                aria-invalid={Boolean(fieldErrors.email)}
                className="form-control"
                id="email"
                onBlur={() => {
                  setTouched((current) => ({ ...current, email: true }))
                  setFieldErrors((current) => ({ ...current, email: validateEmail(email) }))
                }}
                onValueChange={(value) => {
                  setEmail(value)
                  if (touched.email) {
                    setFieldErrors((current) => ({ ...current, email: validateEmail(value) }))
                  }
                }}
                placeholder="you@example.com"
                value={email}
              />
              {fieldErrors.email && <p className="field-error" id="login-email-error">{fieldErrors.email}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <Input
                autoComplete="current-password"
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                aria-invalid={Boolean(fieldErrors.password)}
                className="form-control"
                id="password"
                onBlur={() => {
                  setTouched((current) => ({ ...current, password: true }))
                  setFieldErrors((current) => ({ ...current, password: validateLoginPassword(password) }))
                }}
                onChange={(event) => {
                  const value = event.target.value
                  setPassword(value)
                  if (touched.password) {
                    setFieldErrors((current) => ({ ...current, password: validateLoginPassword(value) }))
                  }
                }}
                placeholder="Your password"
                type="password"
                value={password}
              />
              {fieldErrors.password && <p className="field-error" id="login-password-error">{fieldErrors.password}</p>}
            </div>
            <button className="button auth-submit" disabled={submitting} type="submit">
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="auth-bottom">New to daybook? <Link to="/register">Create an account</Link></p>
        </div>
      </section>
    </main>
  )
}
