import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { PasswordInput } from '../components/PasswordInput'
import {
  validateRegistrationConfirmation,
  validateRegistrationPassword,
} from '../schemas/auth.schema'
import { resetPasswordRequest } from '../services/auth'
import { getAuthErrorMessage } from '../utils/authError'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({ password: '', confirmPassword: '' })
  const [requestError, setRequestError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = {
      password: validateRegistrationPassword(password),
      confirmPassword: validateRegistrationConfirmation(password, confirmPassword),
    }
    setFieldErrors(errors)
    setRequestError('')
    if (errors.password || errors.confirmPassword || !token) {
      if (!token) setRequestError('This reset link is missing its token. Request a new link to continue.')
      return
    }

    setSubmitting(true)
    try {
      await resetPasswordRequest(token, password)
      navigate('/login', {
        replace: true,
        state: { message: 'Your password has been updated. Sign in with your new password.' },
      })
    } catch (error) {
      setRequestError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageLayout
      eyebrow="Account recovery"
      subtitle="Choose a new password for your account."
      title="Reset your password"
    >
      {requestError && <div className="alert" role="alert">{requestError}</div>}
      {!token ? (
        <div className="auth-confirmation">
          <p>Use the reset link from your email, or request a new one.</p>
          <Link className="button auth-submit" to="/forgot-password">Request a reset link</Link>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="password">New password</label>
            <PasswordInput
              autoComplete="new-password"
              aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined}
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
              placeholder="Enter a strong password"
              value={password}
            />
            {fieldErrors.password && <p className="field-error" id="reset-password-error">{fieldErrors.password}</p>}
          </div>
          <div className="form-field">
            <label htmlFor="confirmPassword">Confirm new password</label>
            <PasswordInput
              autoComplete="new-password"
              aria-describedby={fieldErrors.confirmPassword ? 'reset-confirm-error' : undefined}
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
              <p className="field-error" id="reset-confirm-error">{fieldErrors.confirmPassword}</p>
            )}
          </div>
          <p className="password-hint">Use at least 8 characters, including uppercase, lowercase, a number and a symbol.</p>
          <button className="button auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Updating password…' : 'Update password'}
          </button>
        </form>
      )}
      <p className="auth-bottom">Remembered it? <Link to="/login">Back to sign in</Link></p>
    </AuthPageLayout>
  )
}
