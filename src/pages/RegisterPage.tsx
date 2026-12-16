import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { EmailInput } from '../components/EmailInput'
import { startRegistrationRequest, resendRegistrationLinkRequest } from '../services/auth'
import { emailSchema, validateEmail } from '../schemas/auth.schema'
import { getAuthErrorMessage } from '../utils/authError'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [resendNotice, setResendNotice] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationError = validateEmail(email)
    setFieldError(validationError)
    setRequestError('')
    if (validationError) return

    setSubmitting(true)
    try {
      await startRegistrationRequest(emailSchema.parse(email))
      setSent(true)
    } catch (error) {
      setRequestError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    setRequestError('')
    setResendNotice('')
    setResending(true)
    try {
      setResendNotice(await resendRegistrationLinkRequest(emailSchema.parse(email)))
    } catch (error) {
      setRequestError(getAuthErrorMessage(error))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthPageLayout
      eyebrow={sent ? 'Check your inbox' : 'Get started'}
      subtitle={
        sent
          ? `If this email can be registered, a setup link will be sent to ${email.trim()}.`
          : 'Enter your email and we’ll send you a link to create your account.'
      }
      title={sent ? 'Your setup link is on its way' : 'Create your account'}
    >
      {requestError && <div className="alert" role="alert">{requestError}</div>}
      {resendNotice && <div className="auth-notice" role="status">{resendNotice}</div>}
      {!sent ? (
        <form noValidate onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email address</label>
            <EmailInput
              autoComplete="email"
              aria-describedby={fieldError ? 'register-email-error' : undefined}
              aria-invalid={Boolean(fieldError)}
              className="form-control"
              id="email"
              onBlur={() => setFieldError(validateEmail(email))}
              onValueChange={(value) => {
                setEmail(value)
                setFieldError(validateEmail(value))
              }}
              placeholder="you@example.com"
              value={email}
            />
            {fieldError && <p className="field-error" id="register-email-error">{fieldError}</p>}
          </div>
          <button className="button auth-submit" disabled={submitting} type="submit">
            {submitting ? 'Sending link…' : 'Email me a setup link'}
          </button>
        </form>
      ) : (
        <div className="auth-confirmation">
          <p>Open the email and follow the link to verify your address and set your name and password.</p>
          <button
            className="button button-secondary auth-submit"
            disabled={resending}
            onClick={handleResend}
            type="button"
          >
            {resending ? 'Sending…' : 'Resend setup link'}
          </button>
          <button
            className="auth-text-button"
            onClick={() => {
              setSent(false)
              setRequestError('')
              setResendNotice('')
            }}
            type="button"
          >
            Use a different email
          </button>
        </div>
      )}
      <p className="auth-bottom">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthPageLayout>
  )
}
