import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

interface AuthPageLayoutProps {
  children: ReactNode
  eyebrow: string
  subtitle: string
  title: string
}

export function AuthPageLayout({
  children,
  eyebrow,
  subtitle,
  title,
}: AuthPageLayoutProps) {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" to="/login">
          <span className="brand-mark"><Icon name="note" /></span>daybook
        </Link>
        <div className="aside-copy">
          <p className="eyebrow">A quieter kind of workspace</p>
          <h2>Make room for what matters.</h2>
          <p>Gather your thoughts, keep track of the little things, and come back to them whenever you need.</p>
        </div>
        <div className="aside-footer">A little more clarity, every day.</div>
      </aside>
      <section className="auth-content-wrap">
        <div className="auth-content">
          <Link className="brand auth-mobile-brand" to="/login">
            <span className="brand-mark"><Icon name="note" /></span>daybook
          </Link>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  )
}
