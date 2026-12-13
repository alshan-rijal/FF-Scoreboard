import { useState } from 'react'
import { NavLink } from 'react-router'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { enableSound, soundOn } from '../utils/sounds'

const LINKS = [
  ['/', 'Score', true],
  ['/details', 'Details'],
  ['/teams', 'Admin Teams'],
  ['/control', 'Admin Control'],
]

export default function Nav({ user }) {
  const [sound, setSound] = useState(soundOn())

  return (
    <header className="nav">
      <img className="nav-logo" src="/logo.png" alt="VAC 2083" />
      <nav className="nav-links">
        {LINKS.map(([to, label, end]) => (
          <NavLink key={to} to={to} end={end}>{label}</NavLink>
        ))}
      </nav>
      <div className="nav-end">
        {!sound && (
          <button type="button" className="btn sm ghost"
            onClick={() => { enableSound(); setSound(true) }}>Enable sound</button>
        )}
        {user && (
          <button type="button" className="btn sm ghost" onClick={() => signOut(auth)}>Sign out</button>
        )}
      </div>
    </header>
  )
}
