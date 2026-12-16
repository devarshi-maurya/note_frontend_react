import api from './axios'

interface AuthResponse {
  access_token: string
}

interface AuthMessageResponse {
  message: string
}

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/login', { email, password })
  return data.access_token
}

export async function startRegistrationRequest(email: string) {
  const { data } = await api.post<AuthMessageResponse>('/register', { email })
  return data.message
}

export async function completeRegistrationRequest(
  token: string,
  name: string,
  password: string,
) {
  const { data } = await api.post<AuthMessageResponse>('/complete-registration', {
    token,
    name,
    password,
  })
  return data.message
}

export async function resendRegistrationLinkRequest(email: string) {
  const { data } = await api.post<AuthMessageResponse>('/resend-registration-link', {
    email,
  })
  return data.message
}

export async function forgotPasswordRequest(email: string) {
  const { data } = await api.post<AuthMessageResponse>('/forgot-password', { email })
  return data.message
}

export async function resetPasswordRequest(token: string, password: string) {
  const { data } = await api.post<AuthMessageResponse>('/reset-password', {
    token,
    password,
  })
  return data.message
}
