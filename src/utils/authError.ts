import axios from 'axios'

export function getAuthErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(' ')
    if (message) return message
    if (error.request) {
      return 'Could not reach the server. Check that the API is running and try again.'
    }
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
