import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { Input } from '../components/Input'
import { PasswordInput } from '../components/PasswordInput'
import {
  nameSchema,
  validateName,
  validateRegistrationConfirmation,
  validateRegistrationPassword,
} from '../schemas/auth.schema'
import { completeRegistrationRequest } from '../services/auth'
import { getAuthErrorMessage } from '../utils/authError'

export function CompleteRegistrationPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    password: '',
    confirmPassword: '',
  })
  const [requestError, setRequestError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = {
      name: validateName(name),
      password: validateRegistrationPassword(password),
      confirmPassword: validateRegistrationConfirmation(password, confirmPassword),
    }
    setFieldErrors(errors)
    setRequestError('')
    if (errors.name || errors.password || errors.confirmPassword || !token) {
      if (!token) setRequestError('This setup link is missing its token. Request a new link to continue.')
      return
    }

    setSubmitting(true)
    try {
      await completeRegistrationRequest(token, nameSchema.parse(name), password)
      navigate('/login', {
        replace: true,
        state: { message: 'Your account is ready. Sign in with your new password.' },
      })
    } catch (error) {
      setRequestError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageLayout
      eyebrow="Verify your email"
      subtitle="Choose your name and a strong password to finish creating your account."
      title="Set up your account"
    >
      {requestError && <div className="alert" role="alert">{requestError}</div>}
      {!token ? (
        <div className="auth-confirmation">
          <p>Use the setup link from your email, or request a new one.</p>
          <Link className="button auth-submit" to="/register">Request a setup link</Link>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="name">Your name</label>
            <Input
              autoComplete="name"
              aria-describedby={fieldErrors.name ? 'complete-name-error' : undefined}
              aria-invalid={Boolean(fieldErrors.name)}
              className="form-control"
              id="name"
              onChange={(event) => {
                const value = event.target.value
                setName(value)
                setFieldErrors((current) => ({ ...current, name: validateName(value) }))
              }}
              placeholder="Alex"
              type="text"
              value={name}
            />
            {fieldErrors.name && <p className="field-error" id="complete-name-error">{fieldErrors.name}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              autoComplete="new-password"
              aria-describedby={fieldErrors.password ? 'complete-password-error' : undefined}
              aria-invalid={Boolean(fieldErrors.password)}
              className="form-control"
              id="password"
              onChange={(event) => {
                const value = event.target.value
                setPassword(value)
                setFieldErrors((current) => ({
                  ...current,
                  password: validateRegistrationPassword(value),
                  confirmPassword: validateRegistrationConfirmation(value, confirmPassword),
                }))
              }}
              placeholder="Create a strong password"
              value={password}
            />
            {fieldErrors.password && <p className="field-error" id="complete-password-error">{fieldErrors.password}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <PasswordInput
              autoComplete="new-password"
              aria-describedby={fieldErrors.confirmPassword ? 'complete-confirm-error' : undefined}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              className="form-control"
              id="confirmPassword"
              onChange={(event) => {
                const value = event.target.value
                setConfirmPassword(value)
                setFieldErrors((current) => ({
                  ...current,
                  confirmPassword: validateRegistrationConfirmation(password, value),
                }))
              }}
              placeholder="Re-enter your password"
              value={confirmPassword}
            />
            {fieldErrors.confirmPassword && (
              <p className="field-error" id="complete-confirm-error">{fieldErrors.confirmPassword}</p>
            )}
          </div>
          <p className="password-hint">Use at least 8 characters, including uppercase, lowercase, a number and a symbol.</p>
          <button className="button auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Creating account…' : 'Complete registration'}
          </button>
        </form>
      )}
      <p className="auth-bottom">Already registered? <Link to="/login">Sign in</Link></p>
    </AuthPageLayout>
  )
}
