import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch } from '../app/hooks'
import { useAuth } from '../context/useAuth'
import { clearNotesState } from '../features/notes/notesSlice'
import { Icon } from './Icon'
import { NoteCountBadge } from './NoteCountBadge'

export function AppShell() {
  const { user, logout } = useAuth()
  const dispatch = useAppDispatch()
  const location = useLocation()
  const [formattedDate] = useState(() =>
    new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date()),
  )
  const heading = location.pathname.startsWith('/admin') ? 'Admin dashboard' : 'My notes'

  function handleLogout() {
    logout()
    dispatch(clearNotesState())
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <NavLink className="brand" to={user?.role === 'ADMIN' ? '/admin' : '/notes'}>
          <span className="brand-mark"><Icon name="note" /></span>
          <span>daybook</span>
        </NavLink>

        <p className="side-label">Workspace</p>
        <nav className="side-nav" aria-label="Main navigation">
          {user?.role === 'ADMIN' && (
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/admin">
              <Icon name="users" /> Admin dashboard
            </NavLink>
          )}
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/notes">
            <Icon name="note" /> My notes
          </NavLink>
          
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <strong>A little space to think.</strong>
            <p>Keep your ideas, reminders and plans somewhere calm.</p>
          </div>
          <div className="user-chip">
            <span className="avatar">{user?.name.slice(0, 2)}</span>
            <div className="user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.role === 'ADMIN' ? 'Administrator' : 'Personal account'}</span>
            </div>
            <button className="logout-button" type="button" onClick={handleLogout} aria-label="Log out" title="Log out">
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <span className="breadcrumb">Workspace <span aria-hidden="true">/</span> {heading}</span>
          <div className="topbar-tools">
            <NoteCountBadge />
            <span className="topbar-date">{formattedDate}</span>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  )
}
