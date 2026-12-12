import { Navigate, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { configured } from './firebase'
import BigScreen from './pages/BigScreen.jsx'
import Scorer from './pages/Scorer.jsx'
import Login from './pages/Login.jsx'
import Details from './pages/Details.jsx'
import Players from './pages/Players.jsx'
import Teams from './pages/Teams.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  if (!configured) {
    return <p className="notice">Paste your Firebase config into src/firebase.js, then save.</p>
  }
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/screen" element={<BigScreen />} />
        <Route path="/login" element={<Login />} />
        <Route path="/details" element={<Details />} />
        <Route path="/players" element={<Players />} />
        <Route path="/teams" element={<ProtectedRoute><Teams /></ProtectedRoute>} />
        <Route path="/scorer" element={<ProtectedRoute><Scorer /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/screen" />} />
      </Routes>
    </MotionConfig>
  )
}
