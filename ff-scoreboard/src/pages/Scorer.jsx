import { increment, ref, set, update } from 'firebase/database'
import { Link } from 'react-router'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'
import { rankTeams } from '../utils/scoring'

export default function Scorer() {
  const { teams, results, currentMatch } = useLiveData()
  // fixed order, so buttons never move while you are tapping
  const rows = rankTeams(teams, results, currentMatch)
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
  const path = `results/${currentMatch}`
  const match = results[currentMatch] || {}
  const matchNumber = Number(currentMatch.replace('match', ''))

  const kill = (id, n) => {
    if (n < 0 && !match[id]?.kills) return
    update(ref(db, `${path}/${id}`), { kills: increment(n) })
  }

  const playerKill = (id, slot, n) => {
    if (n < 0 && !match[id]?.playerKills?.[slot]) return
    update(ref(db, `${path}/${id}`), {
      kills: increment(n),
      [`playerKills/${slot}`]: increment(n),
    })
  }

  function eliminate(id) {
    const alive = rows.filter((t) => t.alive)
    const changes = { [`${id}/alive`]: false, [`${id}/placement`]: alive.length }
    if (alive.length === 2) {
      changes[`${alive.find((t) => t.id !== id).id}/placement`] = 1
    }
    update(ref(db, path), changes)
  }

  function restore(id) {
    const changes = { [`${id}/alive`]: true, [`${id}/placement`]: 0 }
    rows.filter((t) => t.alive).forEach((t) => (changes[`${t.id}/placement`] = 0))
    update(ref(db, path), changes)
  }

  function addTeams() {
    const sample = {}
    for (let i = 1; i <= 12; i++) sample[`team${i}`] = { name: `Team ${i}` }
    set(ref(db, 'teams'), sample)
  }

  const goTo = (n) => {
    if (window.confirm(`Switch to match ${n}?`)) set(ref(db, 'live/currentMatch'), `match${n}`)
  }

  return (
    <main className="scorer">
      <h1>Scorer: match {matchNumber}</h1>
      <Link to="/teams">Edit teams and players</Link>
      {rows.length === 0 && <button onClick={addTeams}>Add 12 sample teams</button>}
      {rows.map((t) => (
        <div key={t.id} className={`card ${t.alive ? '' : 'out'}`}>
          <b>{t.name}: {match[t.id]?.kills || 0} kills</b>
          {Object.entries(t.players || {}).map(([slot, name]) => (
            <div key={slot} className="player">
              <span>{name}: {match[t.id]?.playerKills?.[slot] || 0}</span>
              <button onClick={() => playerKill(t.id, slot, 1)}>+1</button>
              <button onClick={() => playerKill(t.id, slot, -1)}>−1</button>
            </div>
          ))}
          {!t.players && <button onClick={() => kill(t.id, 1)}>+1 kill</button>}
          {!t.players && <button onClick={() => kill(t.id, -1)}>−1</button>}
          {t.alive
            ? <button onClick={() => eliminate(t.id)}>Eliminated</button>
            : <button onClick={() => restore(t.id)}>Bring back</button>}
        </div>
      ))}
      <nav>
        {matchNumber > 1 && <button onClick={() => goTo(matchNumber - 1)}>Previous match</button>}
        <button onClick={() => goTo(matchNumber + 1)}>Next match</button>
      </nav>
    </main>
  )
}
