// index = finishing position
const PLACE_POINTS = [0, 12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0]

export function rankTeams(teams, results, currentMatch) {
  return Object.entries(teams)
    .map(([id, team]) => {
      const row = { id, ...team, kills: 0, place: 0, booyahs: 0 }
      for (const match of Object.values(results)) {
        const r = match?.[id]
        if (!r) continue
        row.kills += r.kills || 0
        row.place += PLACE_POINTS[r.placement || 0] || 0
        if (r.placement === 1) row.booyahs += 1
      }
      row.total = row.kills + row.place
      row.alive = results[currentMatch]?.[id]?.alive !== false
      return row
    })
    .sort((a, b) =>
      b.total - a.total || b.booyahs - a.booyahs || b.place - a.place || b.kills - a.kills)
}
