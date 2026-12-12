import { Link } from 'react-router'
import useLiveData from '../hooks/useLiveData'

export default function Players() {
  const { teams, results } = useLiveData()
  const players = Object.entries(teams)
    .flatMap(([teamId, team]) =>
      Object.entries(team.players || {}).map(([slot, name]) => ({
        key: `${teamId}-${slot}`,
        name,
        team: team.name,
        kills: Object.values(results).reduce(
          (sum, match) => sum + (match?.[teamId]?.playerKills?.[slot] || 0), 0),
      })))
    .sort((a, b) => b.kills - a.kills || a.name.localeCompare(b.name))

  return (
    <main className="page">
      <nav><Link to="/details">Team standings</Link><Link to="/players">Player kills</Link></nav>
      <h1>Player kills</h1>
      {players.length === 0 && <p>No players yet. Staff can add them on the teams page.</p>}
      <div className="scroll">
        <table>
          <thead><tr><th>Rank</th><th>Player</th><th>Team</th><th>Kills</th></tr></thead>
          <tbody>
            {players.map((p, i) => (
              <tr key={p.key}><td>{i + 1}</td><td>{p.name}</td><td>{p.team}</td><td>{p.kills}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
