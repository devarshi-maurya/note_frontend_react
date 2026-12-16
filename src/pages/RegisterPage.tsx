import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { EmailInput } from '../components/EmailInput'
import { Icon } from '../components/Icon'
import { Input } from '../components/Input'
import { PasswordInput } from '../components/PasswordInput'
import { useAuth } from '../context/useAuth'
import {
  validateEmail,
  validateName,
  validateRegistrationConfirmation,
  validateRegistrationPassword,
} from '../schemas/auth.schema'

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
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validateRegistrationPassword(password),
      confirmPassword: validateRegistrationConfirmation(password, confirmPassword),
    }
    setFieldErrors(validationErrors)
    setTouched({ name: true, email: true, password: true, confirmPassword: true })
    setError('')
    if (
      validationErrors.name ||
      validationErrors.email ||
      validationErrors.password ||
      validationErrors.confirmPassword
    ) return

    setSubmitting(true)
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
          <form noValidate onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Your name</label>
              <Input
                autoComplete="name"
                aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
                aria-invalid={Boolean(fieldErrors.name)}
                className="form-control"
                id="name"
                onBlur={() => {
                  setTouched((current) => ({ ...current, name: true }))
                  setFieldErrors((current) => ({ ...current, name: validateName(name) }))
                }}
                onChange={(event) => {
                  const value = event.target.value
                  setName(value)
                  if (touched.name) {
                    setFieldErrors((current) => ({ ...current, name: validateName(value) }))
                  }
                }}
                placeholder="Alex Morgan"
                type="text"
                value={name}
              />
              {fieldErrors.name && <p className="field-error" id="register-name-error">{fieldErrors.name}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <EmailInput
                autoComplete="email"
                aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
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
              {fieldErrors.email && <p className="field-error" id="register-email-error">{fieldErrors.email}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <PasswordInput
                autoComplete="new-password"
                aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
                aria-invalid={Boolean(fieldErrors.password)}
                className="form-control"
                id="password"
                onBlur={() => {
                  setTouched((current) => ({ ...current, password: true }))
                  setFieldErrors((current) => ({ ...current, password: validateRegistrationPassword(password) }))
                }}
                onChange={(event) => {
                  const value = event.target.value
                  setPassword(value)
                  if (touched.confirmPassword) {
                    setFieldErrors((current) => ({
                      ...current,
                      confirmPassword: validateRegistrationConfirmation(value, confirmPassword),
                    }))
                  }
                  if (touched.password) {
                    setFieldErrors((current) => ({ ...current, password: validateRegistrationPassword(value) }))
                  }
                }}
                placeholder="Create a strong password"
                value={password}
              />
              {fieldErrors.password && <p className="field-error" id="register-password-error">{fieldErrors.password}</p>}
            </div>
            <div className="form-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <PasswordInput
                autoComplete="new-password"
                aria-describedby={fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                className="form-control"
                id="confirmPassword"
                onBlur={() => {
                  setTouched((current) => ({ ...current, confirmPassword: true }))
                  setFieldErrors((current) => ({
                    ...current,
                    confirmPassword: validateRegistrationConfirmation(password, confirmPassword),
                  }))
                }}
                onChange={(event) => {
                  const value = event.target.value
                  setConfirmPassword(value)
                  if (touched.confirmPassword) {
                    setFieldErrors((current) => ({
                      ...current,
                      confirmPassword: validateRegistrationConfirmation(password, value),
                    }))
                  }
                }}
                placeholder="Re-enter your password"
                value={confirmPassword}
              />
              {fieldErrors.confirmPassword && (
                <p className="field-error" id="register-confirm-password-error">
                  {fieldErrors.confirmPassword}
                </p>
              )}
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
