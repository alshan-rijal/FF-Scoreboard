import { Link } from 'react-router'
import useLiveData from '../hooks/useLiveData'
import { rankTeams } from '../utils/scoring'

export default function Details() {
  const { teams, results, currentMatch } = useLiveData()
  const rows = rankTeams(teams, results, currentMatch)

  const playerKills = (teamId, slot) =>
    Object.values(results).reduce(
      (sum, match) => sum + (match?.[teamId]?.playerKills?.[slot] || 0), 0)

  return (
    <main className="page">
      <nav>
        <Link to="/details">Team standings</Link>
        <Link to="/players">Player kills</Link>
      </nav>
      <h1>All teams</h1>

      {rows.map((t, i) => (
        <section key={t.id} style={{ marginTop: '2rem' }}>
          <h2>{i + 1}. {t.name}: {t.total} points</h2>
          <p>
            {t.kills} kills, {t.place} placement points,
            {' '}{t.alive ? 'alive' : 'eliminated'}
          </p>
          <table>
            <thead>
              <tr><th>Player</th><th>Kills</th></tr>
            </thead>
            <tbody>
              {Object.entries(t.players || {}).map(([slot, name]) => (
                <tr key={slot}>
                  <td>{name}</td>
                  <td>{playerKills(t.id, slot)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </main>
  )
}   
