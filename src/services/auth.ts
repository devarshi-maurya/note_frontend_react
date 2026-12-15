import api from './axios'

interface AuthResponse {
  access_token: string
}

export async function loginRequest(email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/login', { email, password })
  return data.access_token
}

export async function registerRequest(name: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>('/register', { name, email, password })
  return data.access_token
}
