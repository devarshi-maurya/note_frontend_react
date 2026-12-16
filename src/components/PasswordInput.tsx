import { useEffect, useState } from 'react'
import { Icon } from './Icon'
import { Input, type InputProps } from './Input'

const PASSWORD_VISIBILITY_DURATION_MS = 3000

export type PasswordInputProps = Omit<InputProps, 'type'>

export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!isVisible) return

    const timeoutId = window.setTimeout(
      () => setIsVisible(false),
      PASSWORD_VISIBILITY_DURATION_MS,
    )
    return () => window.clearTimeout(timeoutId)
  }, [isVisible])

  return (
    <div className="password-input-wrap">
      <Input {...props} type={isVisible ? 'text' : 'password'} />
      <button
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        aria-pressed={isVisible}
        className="password-toggle"
        onClick={() => setIsVisible((visible) => !visible)}
        type="button"
      >
        <Icon name={isVisible ? 'eyeOff' : 'eye'} />
      </button>
    </div>
  )
}
