import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { AppShell } from './components/AppShell'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { CompleteRegistrationPage } from './pages/CompleteRegistrationPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { NotesPage } from './pages/NotesPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { ProtectedRoutes } from './routes/ProtectedRoutes'
import { RoleRoutes } from './routes/RoleRoutes'
import './App.css'

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/notes'} replace />
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={user ? <HomeRedirect /> : <LoginPage />} />
      <Route path="/register" element={user ? <HomeRedirect /> : <RegisterPage />} />
      <Route path="/complete-registration" element={<CompleteRegistrationPage />} />
      <Route path="/forgot-password" element={user ? <HomeRedirect /> : <ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoutes />}>
        <Route element={<AppShell />}>
          <Route path="/notes" element={<NotesPage />} />
          <Route element={<RoleRoutes allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
