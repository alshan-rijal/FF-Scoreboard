// index = finishing position
export const PLACE_POINTS = [0, 12, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0]

/* Match ids carry their stage: g1, g2… for the group, f1–f5 for the Grand Final. */
export const FINAL_MATCHES = ['f1', 'f2', 'f3', 'f4', 'f5']
export const STAGE_LABEL = { group: 'Group Stage', final: 'Grand Final' }

const GROUP_ID = /^g\d+$/
const FINAL_ID = /^f\d+$/

export const stageOf = (id) => (FINAL_ID.test(id) ? 'final' : 'group')
export const matchNumber = (id) => Number(String(id).replace(/\D/g, '')) || 1

/** 'g3' -> 'Match 03'. No total number of matches is assumed. */
export const matchLabel = (id) => `Match ${String(matchNumber(id)).padStart(2, '0')}`

/** The stored live id, or g1 if it is not one this app writes (stale/legacy data). */
export function liveMatch(currentMatch) {
  const id = String(currentMatch || '')
  return GROUP_ID.test(id) || FINAL_ID.test(id) ? id : 'g1'
}

/** Every group match that exists. g1 always does, so the board is never empty. */
export function stageMatches(stage, results, matches, live) {
  if (stage === 'final') return FINAL_MATCHES
  // Only ids this app writes count, so a stray key can never invent a phantom match.
  const ids = new Set(['g1'])
  for (const k of Object.keys(results || {})) if (GROUP_ID.test(k)) ids.add(k)
  for (const k of Object.keys(matches || {})) if (GROUP_ID.test(k)) ids.add(k)
  if (GROUP_ID.test(live)) ids.add(live)
  return [...ids].sort((a, b) => matchNumber(a) - matchNumber(b))
}

/** Grand Final is a subset of the 12. `live/finalTeams` marks the ones left out. */
export function finalTeamIds(teams, finalTeams) {
  return Object.keys(teams || {}).filter((id) => finalTeams?.[id] !== false)
}

/** total points -> Booyahs -> kills, the tournament's tie-breakers. */
export function rankTeams(teams, results, matchIds, teamIds) {
  return (teamIds || Object.keys(teams || {}))
    .map((id) => {
      const row = { id, ...teams[id], kills: 0, place: 0, booyahs: 0 }
      for (const m of matchIds) {
        const r = results?.[m]?.[id]
        if (!r) continue
        row.kills += r.kills || 0
        row.place += PLACE_POINTS[r.placement || 0] || 0
        if (r.placement === 1) row.booyahs += 1
      }
      row.total = row.kills + row.place
      return row
    })
    .sort((a, b) => b.total - a.total || b.booyahs - a.booyahs || b.kills - a.kills)
}

export const playersOf = (team) => Object.entries(team?.players || {})

export const killsIn = (results, matchId, teamId, slot) =>
  results?.[matchId]?.[teamId]?.playerKills?.[slot] || 0

export const killsInStage = (results, matchIds, teamId, slot) =>
  matchIds.reduce((n, m) => n + killsIn(results, m, teamId, slot), 0)

export const teamKillsInStage = (results, matchIds, teamId) =>
  matchIds.reduce((n, m) => n + (results?.[m]?.[teamId]?.kills || 0), 0)

/** The team that took the Booyah in a match, by placement 1. */
export const booyahTeam = (results, matchId) =>
  Object.keys(results?.[matchId] || {}).find((id) => results[matchId][id]?.placement === 1)
