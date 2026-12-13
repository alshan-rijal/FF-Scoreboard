import { Navigate, Outlet, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { configured } from './firebase'
import Nav from './components/Nav'
import Admin from './components/Admin'
import useAuth from './hooks/useAuth'
import Score from './pages/Score'
import Details from './pages/Details'
import Teams from './pages/Teams'
import Control from './pages/Control'

function Layout({ user }) {
  return (
    <div className="shell">
      <div className="app-bar" aria-hidden="true" />
      <Nav user={user} />
      <Outlet />
    </div>
  )
}

export default function App() {
  const user = useAuth()

  if (!configured) {
    return <p className="notice">Paste your Firebase config into src/firebase.js, then save.</p>
  }

  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        {/* The four pages. Login is a popup on the admin ones, not a route. */}
        <Route element={<Layout user={user} />}>
          <Route path="/" element={<Score />} />
          <Route path="/details" element={<Details />} />
          <Route path="/teams" element={<Admin user={user}><Teams /></Admin>} />
          <Route path="/control" element={<Admin user={user}><Control /></Admin>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MotionConfig>
  )
}
