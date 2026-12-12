import { ref, set } from 'firebase/database'
import { Link } from 'react-router'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'

const SLOTS = ['p1', 'p2', 'p3', 'p4', 'p5']

export default function Teams() {
  const { teams } = useLiveData()
  const ids = Object.keys(teams).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  function save(e, id) {
    e.preventDefault()
    const form = new FormData(e.target)
    const players = {}
    for (const slot of SLOTS) {
      const name = form.get(slot).trim()
      if (name) players[slot] = name
    }
    set(ref(db, `teams/${id}`), { name: form.get('name').trim(), players })
      .then(() => window.alert('Team saved'))
      .catch(() => window.alert('Not saved. Check your login and database rules.'))
  }

  function add() {
    const next = Math.max(0, ...ids.map((id) => Number(id.replace('team', '')))) + 1
    set(ref(db, `teams/team${next}`), { name: `Team ${next}` })
  }

  return (
    <main className="scorer">
      <Link to="/scorer">Back to scorer</Link>
      <h1>Teams and players</h1>
      {ids.map((id) => (
        <form key={id + JSON.stringify(teams[id])} className="card" onSubmit={(e) => save(e, id)}>
          <input name="name" defaultValue={teams[id].name} aria-label="Team name" required />
          {SLOTS.map((slot, i) => (
            <input key={slot} name={slot} defaultValue={teams[id].players?.[slot] || ''}
              placeholder={i < 4 ? `Player ${i + 1}` : 'Substitute'} />
          ))}
          <button>Save team</button>
        </form>
      ))}
      <nav><button onClick={add}>Add team</button></nav>
    </main>
  )
}
