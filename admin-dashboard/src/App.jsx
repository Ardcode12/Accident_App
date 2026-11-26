import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import Sidebar from './components/Sidebar'
import LoginPage from './pages/LoginPage'
import OverviewPage from './pages/OverviewPage'
import AccidentsPage from './pages/AccidentsPage'
import RegionsPage from './pages/RegionsPage'
import DriversPage from './pages/DriversPage'
import PatientsPage from './pages/PatientsPage'

function ProtectedLayout() {
  const { isAuthenticated } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  if (!isAuthenticated) return <Navigate to="/" replace />

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <main
        className="main-content"
        style={{ marginLeft: collapsed ? 72 : 'var(--sidebar-width)' }}
      >
        <Routes>
          <Route path="/dashboard" element={<OverviewPage />} />
          <Route path="/accidents" element={<AccidentsPage />} />
          <Route path="/regions" element={<RegionsPage />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

function PublicRoute() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <LoginPage />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PublicRoute />} />
            <Route path="/*" element={<ProtectedLayout />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
