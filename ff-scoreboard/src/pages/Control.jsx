import { useState } from 'react'
import { increment, ref, set, update } from 'firebase/database'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'
import {
  STAGE_LABEL, finalTeamIds, liveMatch, matchLabel, matchNumber, playersOf,
  stageMatches, stageOf,
} from '../utils/scoring'

const byId = (a, b) => a.localeCompare(b, undefined, { numeric: true })

export default function Control() {
  const { teams, results, matches, currentMatch, finalTeams, winner } = useLiveData()
  const live = liveMatch(currentMatch)
  const stage = stageOf(live)
  const ids = stageMatches(stage, results, matches, live)
  const match = results[live] || {}
  const locked = matches?.[live]?.locked === true

  const all = Object.keys(teams).sort(byId)
  const [picked, setPicked] = useState(null)
  const [msg, setMsg] = useState('')
  const [confirm, setConfirm] = useState('')
  const [save, setSave] = useState('ok')
  const [resetMsg, setResetMsg] = useState('')

  const teamId = all.includes(picked) ? picked : all[0]
  const team = teams[teamId]
  const players = playersOf(team)
  const isAlive = (id) => match[id]?.alive !== false
  const path = `results/${live}`

  function write(action) {
    setSave('saving')
    return Promise.resolve(action())
      .then(() => setSave('ok'))
      .catch((e) => { setSave('err'); setMsg(String(e?.message || e)) })
  }

  const goStage = (s) => write(() => set(ref(db, 'live/currentMatch'), s === 'final' ? 'f1' : 'g1'))
  const goMatch = (id) => write(() => set(ref(db, 'live/currentMatch'), id))

  function addMatch() {
    const next = Math.max(0, ...ids.map(matchNumber)) + 1
    const id = `g${next}`
    write(() => set(ref(db, `matches/${id}`), { locked: false })).then(() => goMatch(id))
  }

  function playerKill(id, slot, n) {
    if (locked) return
    if (n < 0 && !match[id]?.playerKills?.[slot]) return
    write(() => update(ref(db, `${path}/${id}`), {
      kills: increment(n),
      [`playerKills/${slot}`]: increment(n),
    }))
  }

  function teamKill(id, n) {
    if (locked) return
    if (n < 0 && !match[id]?.kills) return
    write(() => update(ref(db, `${path}/${id}`), { kills: increment(n) }))
  }

  /* Eliminated and Bring back are team-wide: one team, one alive flag. */
  function eliminate(id) {
    if (locked || !isAlive(id)) return
    const alive = all.filter(isAlive)
    const changes = { [`${id}/alive`]: false, [`${id}/placement`]: alive.length }
    if (alive.length === 2) changes[`${alive.find((t) => t !== id)}/placement`] = 1
    write(() => update(ref(db, path), changes))
  }

  function restore(id) {
    // Bringing back a team that is already alive would zero every placement.
    if (locked || isAlive(id)) return
    const changes = { [`${id}/alive`]: true, [`${id}/placement`]: 0 }
    all.filter(isAlive).forEach((t) => (changes[`${t}/placement`] = 0))
    write(() => update(ref(db, path), changes))
  }

  function complete() {
    if (!all.some((id) => match[id]?.placement === 1)) {
      setMsg('No Booyah yet — place a team 1st before completing the match.')
      return
    }
    if (!window.confirm(`Complete ${matchLabel(live)}? Its scores will be locked.`)) return
    write(() => Promise.all([
      update(ref(db, `matches/${live}`), { locked: true }),
      set(ref(db, 'live/winner'), { match: live, at: Date.now() }),
    ])).then(() => setMsg(`${matchLabel(live)} completed — the big screen is crowning the winner.`))
  }

  function reopen() {
    if (!window.confirm(`Reopen ${matchLabel(live)} for corrections?`)) return
    write(() => Promise.all([
      update(ref(db, `matches/${live}`), { locked: false }),
      ...(winner?.match === live ? [set(ref(db, 'live/winner'), null)] : []),
    ])).then(() => setMsg(`${matchLabel(live)} reopened for corrections.`))
  }

  // Grand Final is a subset. A missing key means "in"; false means "left out".
  const toggleFinal = (id, on) =>
    write(() => set(ref(db, `live/finalTeams/${id}`), on ? null : false))

  function reset() {
    // The field renders uppercase via CSS, which never changes the value, so compare
    // the way it is displayed — otherwise lowercase input looks right but does nothing.
    if (confirm.trim().toUpperCase() !== 'RESET') {
      if (save !== 'saving') setResetMsg('Type RESET to confirm the reset.')
      return
    }
    const next = {}
    for (let i = 1; i <= 12; i++) {
      const players = {}
      for (let p = 1; p <= 4; p++) players[`p${p}`] = `Team ${i} Player ${p}`
      // spread keeps whatever staff stored on the team, so logos survive
      next[`team${i}`] = { ...teams[`team${i}`], name: `Team ${i}`, players }
    }
    setConfirm('')            // every attempt clears the box, whether it succeeds or not
    setSave('saving')
    setResetMsg('Resetting…')
    // All four in one round trip, and every path is one a screen is already watching,
    // so every open page updates on its own.
    Promise.all([
      set(ref(db, 'teams'), next),                  // exactly team1–team12; extras deleted
      set(ref(db, 'results'), null),                // kills, placement points, Booyahs — both stages
      set(ref(db, 'matches'), null),                // every match unlocked
      set(ref(db, 'live'), { currentMatch: 'g1' }), // winner cleared, Grand Final selection restored
    ])
      .then(() => {
        setSave('ok')
        setResetMsg('Reset done: 12 teams, every score at zero, back to Group Stage match 1.')
      })
      .catch((e) => {
        setSave('err')
        setResetMsg(`Reset failed: ${e?.message || e}`)
      })
  }

  const status = (id) => (
    <div className="status">
      <button type="button" className={`btn sm${isAlive(id) && !locked ? ' danger' : ''}`}
        disabled={locked || !isAlive(id)} onClick={() => eliminate(id)}>Eliminated</button>
      <button type="button" className={`btn sm${!isAlive(id) && !locked ? ' danger' : ''}`}
        disabled={locked || isAlive(id)} onClick={() => restore(id)}>Bring back</button>
    </div>
  )

  return (
    <div className="page">
      <header className="masthead admin">
        <div className="brand">VAC 2083<small>Free Fire Championship</small></div>
        <h1>Admin Control</h1>
        <div className="meta"><span className="note crew"><i aria-hidden="true" />Staff online</span></div>
      </header>

      {/* Feedback has to sit above the fold: this page is ~1400px of kill lines. */}
      {msg && (
        <div className="sec-head">
          <span className={`kicker${save === 'err' ? ' err' : ''}`}>{msg}</span>
        </div>
      )}

      <div className="sec-head">
        <span className="kicker">Stage</span>
        <span className="kicker">{locked ? `${matchLabel(live)} locked` : 'Match open'}</span>
      </div>
      <div className="tabs">
        {['group', 'final'].map((s) => (
          <button key={s} type="button" className="tab" aria-current={stage === s}
            onClick={() => goStage(s)}>{STAGE_LABEL[s]}</button>
        ))}
      </div>

      <div className="sec-head">
        <span className="kicker">Match</span>
        {stage === 'group' && (
          <button type="button" className="btn sm ghost" onClick={addMatch}>Add match</button>
        )}
      </div>
      <div className="tabs">
        {ids.map((id) => (
          <button key={id} type="button" className="tab" aria-current={live === id}
            onClick={() => goMatch(id)}>{matchLabel(id)}</button>
        ))}
      </div>

      <div className="sec-head">
        <span className="kicker">Match status</span>
        {locked
          ? <button type="button" className="btn sm ghost" onClick={reopen}>Reopen match</button>
          : <button type="button" className="btn sm primary" onClick={complete}>Match completed</button>}
      </div>

      <div className="sec-head">
        <span className="kicker">Grand Final teams</span>
        <span className="kicker">{finalTeamIds(teams, finalTeams).length} of {all.length} playing</span>
      </div>
      <div className="pickgrid">
        {all.map((id) => {
          const on = finalTeams?.[id] !== false
          return (
            <button key={id} type="button" className="btn sm ghost" aria-pressed={on}
              onClick={() => toggleFinal(id, on)}>{teams[id].name}</button>
          )
        })}
      </div>

      <div className="sec-head"><span className="kicker">Select team</span></div>

      <label className="team-select">
        <span className="lab">Selected team</span>
        <select value={teamId || ''} onChange={(e) => setPicked(e.target.value)}>
          {all.map((id) => <option key={id} value={id}>{teams[id].name}</option>)}
        </select>
      </label>

      <div className="scorer-grid">
        <nav className="snav" aria-label="Teams">
          {all.map((id) => (
            <button key={id} type="button" aria-current={id === teamId}
              className={isAlive(id) ? '' : 'out'} onClick={() => setPicked(id)}>{teams[id].name}</button>
          ))}
        </nav>

        {team && (
          <section className="team-panel">
            <div className="tp-head">
              <h2>{team.name}</h2>
              <span className="tk">{match[teamId]?.kills || 0} team kills</span>
            </div>

            <div className="plines">
              <div className="pline head" aria-hidden="true">
                <span>Player</span>
                <span className="h-kills">Kills</span>
                <span>Adjust kills</span>
                <span>Player status</span>
              </div>

              {players.map(([slot, name]) => (
                <div className="pline" key={slot}>
                  <span className="pname">{name}</span>
                  <span className="pkills">
                    {match[teamId]?.playerKills?.[slot] || 0}<span className="unit"> kills</span>
                  </span>
                  <div className="adjust">
                    <button type="button" className="btn sm"
                      disabled={locked || !match[teamId]?.playerKills?.[slot]}
                      onClick={() => playerKill(teamId, slot, -1)}>−1</button>
                    <button type="button" className="btn sm primary" disabled={locked}
                      onClick={() => playerKill(teamId, slot, 1)}>+1</button>
                  </div>
                  {status(teamId)}
                </div>
              ))}

              {players.length === 0 && (
                <div className="pline">
                  <span className="pname">Team kills</span>
                  <span className="pkills">
                    {match[teamId]?.kills || 0}<span className="unit"> kills</span>
                  </span>
                  <div className="adjust">
                    <button type="button" className="btn sm"
                      disabled={locked || !match[teamId]?.kills}
                      onClick={() => teamKill(teamId, -1)}>−1</button>
                    <button type="button" className="btn sm primary" disabled={locked}
                      onClick={() => teamKill(teamId, 1)}>+1</button>
                  </div>
                  {status(teamId)}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="sec-head"><span className="kicker">Reset tournament</span></div>
      <div className="panel-plain">
        <p className="sub">
          Rebuilds 12 teams as “Team 1”–“Team 12”, players as “Team 1 Player 1”–“Team 1 Player 4”,
          and zeroes every kill, point and Booyah. Deletes any extra team. Cannot be undone.
        </p>
        {/* Above the button, not below: the panel sits at the bottom of the page, and
            feedback added under the button can land off-screen. */}
        {resetMsg && (
          <div className="sec-head">
            <span className={`kicker${save === 'err' ? ' err' : ''}`} role="status">{resetMsg}</span>
          </div>
        )}
        <div className="row-inline">
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)}
            placeholder="Type RESET" aria-label="Type RESET to confirm" />
          <button type="button" className="btn danger" onClick={reset}>Reset tournament</button>
        </div>
      </div>
    
      <footer className="stage-foot">
        <span className={`saved${save === 'err' ? ' err' : ''}`} role="status">
          <i aria-hidden="true" />
          {save === 'saving' ? 'Saving…' : save === 'err' ? 'Not saved' : 'All changes saved'}
        </span>
      </footer>
    </div>
  )
}
