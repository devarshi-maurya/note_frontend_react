import { useId, useState, type FocusEventHandler, type KeyboardEventHandler } from 'react'
import { Input, type InputProps } from './Input'

const EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'zoho.com',
]

type EmailInputProps = Omit<InputProps, 'onChange' | 'type' | 'value'> & {
  onValueChange: (value: string) => void
  value: string
}

export function EmailInput({
  onBlur,
  onFocus,
  onKeyDown,
  onValueChange,
  value,
  ...inputProps
}: EmailInputProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listId = useId()
  const atIndex = value.lastIndexOf('@')
  const localPart = value.slice(0, atIndex)
  const domainPart = value.slice(atIndex + 1).toLowerCase()
  const suggestions =
    atIndex > 0
      ? EMAIL_DOMAINS.filter(
          (domain) => domain.startsWith(domainPart) && domain !== domainPart,
        ).map((domain) => `${localPart}@${domain}`)
      : []
  const showSuggestions = isOpen && suggestions.length > 0

  function selectSuggestion(suggestion: string) {
    onValueChange(suggestion)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !suggestions.length) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((current) => (current + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      )
    } else if (event.key === 'Enter' && showSuggestions && activeIndex >= 0) {
      event.preventDefault()
      selectSuggestion(suggestions[activeIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const handleFocus: FocusEventHandler<HTMLInputElement> = (event) => {
    setIsOpen(true)
    onFocus?.(event)
  }

  const handleBlur: FocusEventHandler<HTMLInputElement> = (event) => {
    setIsOpen(false)
    onBlur?.(event)
  }

  return (
    <div className="email-autocomplete">
      <Input
        {...inputProps}
        aria-activedescendant={
          showSuggestions && activeIndex >= 0
            ? `${listId}-${activeIndex}`
            : undefined
        }
        aria-autocomplete="list"
        aria-controls={showSuggestions ? listId : undefined}
        aria-expanded={showSuggestions}
        onBlur={handleBlur}
        onChange={(event) => {
          onValueChange(event.target.value)
          setIsOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        role="combobox"
        type="email"
        value={value}
      />
      {showSuggestions && (
        <ul className="email-suggestions" id={listId} role="listbox">
          {suggestions.map((suggestion, index) => (
            <li
              aria-selected={index === activeIndex}
              id={`${listId}-${index}`}
              key={suggestion}
              onClick={() => selectSuggestion(suggestion)}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
