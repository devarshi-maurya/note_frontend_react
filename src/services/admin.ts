import api from './axios'

export interface AdminUser {
  id: number
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  createdAt: string
}

export interface AdminUsersResponse {
  totalUsers: number
  users: AdminUser[]
}

export async function getAdminUsers() {
  const { data } = await api.get<AdminUsersResponse>('/admin/users')
  return data
}
