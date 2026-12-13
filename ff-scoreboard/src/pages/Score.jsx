import { useEffect, useMemo, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { AnimatePresence, motion } from 'motion/react'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'
import CountUp from '../components/CountUp'
import WinnerOverlay from '../components/WinnerOverlay'
import { eliminatedSound, play } from '../utils/sounds'
import {
  FINAL_MATCHES, PLACE_POINTS, STAGE_LABEL, booyahTeam, finalTeamIds,
  liveMatch as pickLive, matchLabel, rankTeams, stageMatches, stageOf,
} from '../utils/scoring'

const ROW = { type: 'spring', stiffness: 520, damping: 42, mass: .9 }
const BANNER = { type: 'spring', stiffness: 260, damping: 30 }

/** Drawn cross — the ✕ glyph renders at the wrong weight at broadcast sizes. */
function Cross() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="5" fill="none" />
    </svg>
  )
}

export default function Score() {
  const { teams, results, matches, currentMatch, finalTeams } = useLiveData()
  const live = pickLive(currentMatch)
  const stage = stageOf(live)
  const ids = stageMatches(stage, results, matches, live)
  const teamIds = stage === 'final' ? finalTeamIds(teams, finalTeams) : undefined

  // The tab is local only, so viewing an old match never touches the live one.
  const [picked, setPicked] = useState(null)
  const [queue, setQueue] = useState([])
  const [overlay, setOverlay] = useState(null)
  const alert = queue[0]

  const shown = picked === 'total' || ids.includes(picked) ? picked : live
  const rows = rankTeams(teams, results, shown === 'total' ? ids : [shown], teamIds)
    .map((row) => ({ ...row, out: shown !== 'total' && results?.[shown]?.[row.id]?.alive === false }))

  // A knock-out raises the banner and plays that team's file, one after another.
  useEffect(() => {
    let seen = null
    return onValue(ref(db, `results/${live}`), (snap) => {
      const data = snap.val() || {}
      const dead = Object.keys(data).filter((id) => data[id]?.alive === false)
      if (seen) {
        const fresh = dead.filter((id) => !seen.has(id))
        if (fresh.length) {
          setQueue((q) => [...q, ...fresh])
          fresh.forEach((id) => play(eliminatedSound(id)))
        }
      }
      seen = new Set(dead)
    })
  }, [live])

  // Admin Control stamps live/winner when it completes a match.
  useEffect(() => {
    let seen = null
    let ready = false
    return onValue(ref(db, 'live/winner'), (snap) => {
      const w = snap.val()
      const at = w?.at ?? null
      // A stamp already there on the first snapshot is history, not a win happening now.
      // This never compares two devices' clocks, which would silently drop the animation
      // when the screen's clock runs ahead of the operator's.
      // shortcut: a stamp written in the sub-second before that first snapshot is treated
      // as history too; move to ServerValue.TIMESTAMP + .info/serverTimeOffset if that matters.
      if (!ready) { ready = true; seen = at; return }
      if (at === seen) return
      seen = at
      // A cleared stamp — Reset tournament, or a reopened match — takes the crown back down.
      setOverlay(at ? { kind: 'winner', matchId: w.match } : null)
    })
  }, [])

  useEffect(() => {
    if (!alert) return
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), 3000)
    return () => clearTimeout(timer)
  }, [alert])

  const crown = useMemo(() => {
    if (!overlay) return null

    if (overlay.kind === 'champion') {
      const lead = rankTeams(teams, results, FINAL_MATCHES, finalTeamIds(teams, finalTeams))[0]
      if (!lead) return null
      return {
        key: `champion-${lead.id}`, kicker: 'Grand Final', title: 'Champions',
        crown: '2026 world champions', name: lead.name, logo: lead.logo,
        players: Object.values(lead.players || {}), hold: 16000,
        stats: [[lead.total, 'Grand Final points'], [lead.kills, 'Grand Final kills']],
      }
    }

    const matchId = overlay.matchId
    const id = booyahTeam(results, matchId)
    const team = teams?.[id]
    if (!team) return null
    const r = results[matchId]?.[id] || {}
    return {
      key: `winner-${matchId}`, kicker: `${STAGE_LABEL[stageOf(matchId)]} / ${matchLabel(matchId)}`,
      title: 'Booyah!', crown: 'Match winners', name: team.name, logo: team.logo,
      players: Object.values(team.players || {}), hold: 8000,
      stats: [[r.kills || 0, 'Match kills'], [PLACE_POINTS[r.placement || 0] || 0, 'Match points']],
    }
  }, [overlay, teams, results, finalTeams])

  // After the Grand Final's last match, the champion follows.
  const finishCrown = () => setOverlay((o) =>
    (o?.kind === 'winner' && o.matchId === FINAL_MATCHES[FINAL_MATCHES.length - 1] ? { kind: 'champion' } : null))

  return (
    <div className="page lock">
      <header className="masthead">
        <div className="brand">VAC 2083<small>Free Fire Championship</small></div>
        <h1>{STAGE_LABEL[stage]}</h1>
        <div className="meta">
          {shown === live && <span className="live"><i aria-hidden="true" />Live</span>}
          <span className="match">{shown === 'total' ? 'Stage total' : matchLabel(shown)}</span>
        </div>
      </header>

      <div className="tabs">
        {ids.map((id) => (
          <button key={id} type="button" className="tab" aria-current={shown === id}
            onClick={() => setPicked(id)}>{matchLabel(id)}</button>
        ))}
        <button type="button" className="tab" aria-current={shown === 'total'}
          onClick={() => setPicked('total')}>Stage total</button>
        {shown !== live && (
          <button type="button" className="tab back" onClick={() => setPicked(null)}>
            <i aria-hidden="true" />Back to live
          </button>
        )}
      </div>

      {rows.length === 0
        ? <p className="empty">Waiting for teams</p>
        : (
          <section className="lb" aria-label={`${STAGE_LABEL[stage]} standings`}>
            <div className="lb-head" aria-hidden="true">
              <span className="h-rank">Rank</span>
              <span className="h-team">Team</span>
              <span className="h-booyah num">Booyah</span>
              <span className="h-kills num">Kills</span>
              <span className="h-place num">Placement Pts</span>
              <span className="h-total num">Total</span>
              <span />
            </div>

            {rows.map((team, rank) => (
              <motion.div layout key={team.id} transition={ROW}
                className={`lb-row${rank === 0 ? ' leader' : ''}${team.out ? ' out' : ''}`}>
                {rank === 0 && <div className="glow" aria-hidden="true" />}
                <div className="bg" aria-hidden="true" />
                <span className="c-rank">{String(rank + 1).padStart(2, '0')}</span>
                <span className="c-team">
                  <span className="logo">
                    {team.logo ? <img src={team.logo} alt="" /> : 'Logo'}
                  </span>
                  <span className="c-name">{team.name}</span>
                </span>
                <span className="c-num c-booyah"><CountUp value={team.booyahs} /></span>
                <span className="c-num c-kills"><CountUp value={team.kills} /></span>
                <span className="c-num c-place"><CountUp value={team.place} /></span>
                <span className="c-total"><CountUp value={team.total} /></span>
                {team.out
                  ? <span className="c-out" role="img" aria-label="Eliminated"><Cross /></span>
                  : <span />}
              </motion.div>
            ))}
          </section>
        )}

      <footer className="stage-foot">
        <span>VAC 2083 / {STAGE_LABEL[stage]}</span>
        <span>{shown === 'total' ? `${STAGE_LABEL[stage]} to date` : `After ${matchLabel(shown)}`}</span>
      </footer>

      <AnimatePresence>
        {alert && (
          <motion.div key={alert} className="alert"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="alert-banner" transition={BANNER}
              initial={{ x: '-105%' }} animate={{ x: 0 }} exit={{ x: '105%' }}>
              <span className="alert-box" aria-hidden="true"><Cross /></span>
              <span className="alert-text">{teams[alert]?.name} Eliminated</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {crown && <WinnerOverlay key={crown.key} data={crown} onDone={finishCrown} />}
      </AnimatePresence>
    </div>
  )
}
