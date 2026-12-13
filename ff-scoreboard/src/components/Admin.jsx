import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

/** Staff login is a popup, not a page. */
export function LoginDialog() {
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.target)
    setError('')
    try {
      await signInWithEmailAndPassword(auth, form.get('email'), form.get('password'))
    } catch {
      setError('Login failed. Check the email, password and internet connection.')
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Staff login">
      <form className="modal-card" onSubmit={submit}>
        <h2>Staff login</h2>
        <p className="sub">Sign in to manage matches and team scores.</p>
        <label className="field">
          <span className="lab">Email address</span>
          <input name="email" type="email" autoComplete="username" required autoFocus />
        </label>
        <label className="field">
          <span className="lab">Password</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button type="submit" className="btn primary">Sign in</button>
        <p className="err" role="alert">{error}</p>
      </form>
    </div>
  )
}

/** Wraps an admin page: shows the login popup instead until staff sign in. */
export default function Admin({ user, children }) {
  if (user === undefined) return <p className="notice">Checking login…</p>
  return user ? children : <LoginDialog />
}
