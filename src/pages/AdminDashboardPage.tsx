import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Icon } from '../components/Icon'
import { Input } from '../components/Input'
import { getAdminUsers, type AdminUser } from '../services/admin'

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(' ')
    if (message) return message
    if (error.request) return 'Could not reach the server. Check that the API is running and try again.'
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

export function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadUsers() {
      try {
        const result = await getAdminUsers()
        setUsers(result.users)
        setTotalUsers(result.totalUsers)
      } catch (requestError) {
        setError(getErrorMessage(requestError))
      } finally {
        setLoading(false)
      }
    }

    void loadUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    if (!query) return users
    return users.filter((user) =>
      `${user.name} ${user.email} ${user.role}`.toLocaleLowerCase().includes(query),
    )
  }, [search, users])

  const admins = users.filter((user) => user.role === 'ADMIN').length
  const members = users.filter((user) => user.role === 'USER').length

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">People & access</p>
          <h1>Admin dashboard</h1>
          <p className="page-description">A simple overview of everyone in your workspace.</p>
        </div>
      </div>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="stats-grid" aria-label="User statistics">
        <article className="stat-card">
          <div className="stat-card-top"><span>Total users</span><span className="stat-icon"><Icon name="users" /></span></div>
          <div className="stat-value">{loading ? '—' : totalUsers}</div>
        </article>
        <article className="stat-card">
          <div className="stat-card-top"><span>Members</span><span className="stat-icon"><Icon name="user" /></span></div>
          <div className="stat-value">{loading ? '—' : members}</div>
        </article>
        <article className="stat-card">
          <div className="stat-card-top"><span>Administrators</span><span className="stat-icon"><Icon name="shield" /></span></div>
          <div className="stat-value">{loading ? '—' : admins}</div>
        </article>
      </section>

      <section className="table-panel">
        <div className="table-heading">
          <div>
            <h2>All users</h2>
            <span>{loading ? 'Loading directory…' : `${users.length} accounts`}</span>
          </div>
          <label className="search-field">
            <Icon name="search" />
            <Input
              aria-label="Search users"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
              type="search"
              value={search}
            />
          </label>
        </div>
        {loading ? (
          <div className="loading-state"><span className="loading-spinner" aria-label="Loading users" /></div>
        ) : filteredUsers.length ? (
          <div className="table-wrap">
            <table className="users-table">
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="table-user">
                        <span className="table-avatar">{user.name.slice(0, 2)}</span>
                        {user.name}
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td><span className={`role-badge${user.role === 'ADMIN' ? ' admin' : ''}`}>{user.role === 'ADMIN' ? 'Admin' : 'Member'}</span></td>
                    <td>{formatDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <section className="empty-state">
            <div>
              <div className="empty-state-icon"><Icon name={search ? 'search' : 'users'} /></div>
              <h2>{search ? 'No users found' : 'No users yet'}</h2>
              <p>{search ? 'Try another name, email or role.' : 'New accounts will appear here.'}</p>
            </div>
          </section>
        )}
      </section>
    </main>
  )
}
