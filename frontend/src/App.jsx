import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Sessions from './pages/Sessions'
import Reflections from './pages/Reflections'
import Calendar from './pages/Calendar'
import MissedSessions from './pages/MissedSessions'
import Goals from './pages/Goals'
import PerformanceRating from './pages/PerformanceRating'
import CoachFeedback from './pages/CoachFeedback'
import Recovery from './pages/Recovery'
import DisciplineScore from './pages/DisciplineScore'
import Matches from './pages/Matches'

function ProtectedRoute({ children }) {
  const { auth } = useAuth()
  return auth ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { auth } = useAuth()

  return (
    <Routes>
      <Route path="/login"    element={auth ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={auth ? <Navigate to="/" replace /> : <Register />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/"            element={<Dashboard />} />
                <Route path="/sessions"    element={<Sessions />} />
                <Route path="/reflections" element={<Reflections />} />
                <Route path="/calendar"    element={<Calendar />} />
                <Route path="/missed"      element={<MissedSessions />} />
                <Route path="/goals"       element={<Goals />} />
                <Route path="/ratings"     element={<PerformanceRating />} />
                <Route path="/coach"       element={<CoachFeedback />} />
                <Route path="/recovery"    element={<Recovery />} />
                <Route path="/discipline"  element={<DisciplineScore />} />
                <Route path="/matches"     element={<Matches />} />
                <Route path="*"            element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
