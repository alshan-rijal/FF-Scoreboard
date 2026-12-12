import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'

export default function Login() {
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.target)
    try {
      await signInWithEmailAndPassword(auth, form.get('email'), form.get('password'))
      navigate('/scorer')
    } catch {
      setError('Login failed. Check the email, password and internet connection.')
    }
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>Staff login</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Log in</button>
      <p>{error}</p>
    </form>
  )
}
