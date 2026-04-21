import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { AuditLogsPage } from './pages/AuditLogsPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { DepartmentsPage } from './pages/DepartmentsPage.jsx'
import { CoursesPage } from './pages/CoursesPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'
import { ReportsPage } from './pages/ReportsPage.jsx'
import { RegistrationPage } from './pages/RegistrationPage.jsx'
import { ResultsPage } from './pages/ResultsPage.jsx'
import { SettingsPage } from './pages/SettingsPage.jsx'
import { StudentsPage } from './pages/StudentsPage.jsx'
import { UsersPage } from './pages/UsersPage.jsx'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/departments" element={<DepartmentsPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/register" element={<RegistrationPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/audit-logs" element={<AuditLogsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
