import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { EmailInput } from '../components/EmailInput'
import { emailSchema, validateEmail } from '../schemas/auth.schema'
import { forgotPasswordRequest } from '../services/auth'
import { getAuthErrorMessage } from '../utils/authError'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validateEmail(email)
    setFieldError(validationError)
    setRequestError('')
    if (validationError) return

    setSubmitting(true)
    try {
      await forgotPasswordRequest(emailSchema.parse(email))
      setSent(true)
    } catch (error) {
      setRequestError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPageLayout
      eyebrow={sent ? 'Check your inbox' : 'Account recovery'}
      subtitle={
        sent
          ? `If an account exists for ${email.trim()}, a password-reset link will be sent.`
          : 'Enter the email address on your account and we’ll send a password-reset link.'
      }
      title={sent ? 'Check your email' : 'Forgot your password?'}
    >
      {requestError && <div className="alert" role="alert">{requestError}</div>}
      {!sent ? (
        <form noValidate onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <EmailInput
              autoComplete="email"
              aria-describedby={fieldError ? 'forgot-email-error' : undefined}
              aria-invalid={Boolean(fieldError)}
              className="form-control"
              id="email"
              onBlur={() => setFieldError(validateEmail(email))}
              onValueChange={(value) => {
                setEmail(value)
                if (fieldError) setFieldError(validateEmail(value))
              }}
              placeholder="you@example.com"
              value={email}
            />
            {fieldError && <p className="field-error" id="forgot-email-error">{fieldError}</p>}
          </div>
          <button className="button auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      ) : (
        <div className="auth-confirmation">
          <p>If the address is associated with an account, you’ll receive an email with instructions. The link expires after a short time.</p>
          <button
            className="auth-text-button"
            onClick={() => {
              setSent(false)
              setRequestError('')
            }}
            type="button"
          >
            Try another email
          </button>
        </div>
      )}
      <p className="auth-bottom"><Link to="/login">Back to sign in</Link></p>
    </AuthPageLayout>
  )
}
