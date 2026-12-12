import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined)
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  if (user === undefined) return <p className="notice">Checking login…</p>
  return user ? children : <Navigate to="/login" />
}
