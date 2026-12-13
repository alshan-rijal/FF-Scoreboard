import { useRef, useState } from 'react'
import { ref, update } from 'firebase/database'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'

const SLOTS = [
  ['p1', 'Player 01'], ['p2', 'Player 02'],
  ['p3', 'Player 03'], ['p4', 'Player 04'],
]

export default function Teams() {
  const { teams } = useLiveData()
  const ids = Object.keys(teams).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const [picked, setPicked] = useState(null)
  const [status, setStatus] = useState('')
  const form = useRef(null)
  const id = ids.includes(picked) ? picked : ids[0]
  const team = id ? teams[id] : null

  function save(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    const players = {}
    for (const [slot] of SLOTS) {
      const name = String(data.get(slot) || '').trim()
      if (name) players[slot] = name
    }
    setStatus('Saving…')
    // update, not set: a team's logo and anything else stored here survive the edit.
    update(ref(db, `teams/${id}`), { name: String(data.get('name')).trim(), players })
      .then(() => setStatus('Team saved'))
      .catch(() => setStatus('Not saved. Check your login and database rules.'))
  }

  return (
    <div className="page">
      <header className="masthead admin">
        <div className="brand">VAC 2083<small>Free Fire Championship</small></div>
        <h1>Admin Teams</h1>
        <div className="meta"><span className="note">Tournament staff</span></div>
      </header>

      <div className="sec-head"><span className="kicker">Tournament teams</span></div>

      <div className="editor">
        <nav className="tlist" aria-label="Teams">
          {ids.map((key, i) => (
            <button key={key} type="button" aria-current={key === id} onClick={() => setPicked(key)}>
              <i>{String(i + 1).padStart(2, '0')}</i>{teams[key].name}
            </button>
          ))}
        </nav>

        {team && (
          <section className="epanel">
            <h2>Edit team</h2>
            <p className="sub">Update the name and roster for the selected team.</p>

            <form key={id} ref={form} onSubmit={save}>
              <div className="name-row">
                <label className="field">
                  <span className="lab">Team name</span>
                  <input name="name" defaultValue={team.name} required />
                </label>
                <div className="logo-pick">
                  {team.logo ? <img src={team.logo} alt="" /> : <>Team logo<br />Placeholder</>}
                </div>
              </div>

              <div className="sec-head"><span className="kicker gold">Player roster</span></div>
              <div className="roster-grid">
                {SLOTS.map(([slot, label]) => (
                  <label className="field" key={slot}>
                    <span className="lab">{label}</span>
                    <input name={slot} defaultValue={team.players?.[slot] || ''} placeholder={label} />
                  </label>
                ))}
              </div>

              <div className="actions">
                <button type="submit" className="btn primary">Save team</button>
                <button type="button" className="btn" onClick={() => form.current?.reset()}>Cancel</button>
              </div>
            </form>
          </section>
        )}
      </div>

      <footer className="stage-foot">
        <span className={`saved${status.startsWith('Not') ? ' err' : ''}`} role="status">
          <i aria-hidden="true" />{status}
        </span>
      </footer>
    </div>
  )
}
