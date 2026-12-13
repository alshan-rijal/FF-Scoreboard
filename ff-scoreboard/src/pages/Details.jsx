import { useState } from 'react'
import useLiveData from '../hooks/useLiveData'
import {
  STAGE_LABEL, finalTeamIds, killsIn, killsInStage, liveMatch, matchLabel,
  playersOf, rankTeams, stageMatches, stageOf,
} from '../utils/scoring'

export default function Details() {
  const { teams, results, matches, currentMatch, finalTeams } = useLiveData()
  const live = liveMatch(currentMatch)

  // Local picks: viewing another match must never touch the live one.
  const [stage, setStage] = useState(null)
  const [match, setMatch] = useState(null)
  const st = stage || stageOf(live)
  const ids = stageMatches(st, results, matches, live)
  const shown = ids.includes(match) ? match : (stageOf(live) === st ? live : ids[0])
  const rows = rankTeams(teams, results, ids, st === 'final' ? finalTeamIds(teams, finalTeams) : undefined)

  const pickStage = (s) => { setStage(s); setMatch(null) }

  return (
    <div className="page">
      <header className="masthead admin">
        <div className="brand">VAC 2083<small>Free Fire Championship</small></div>
        <h1>Details</h1>
        <div className="meta">
          <span className="tabs">
            {['group', 'final'].map((s) => (
              <button key={s} type="button" className="tab" aria-current={st === s}
                onClick={() => pickStage(s)}>{STAGE_LABEL[s]}</button>
            ))}
          </span>
        </div>
      </header>

      <div className="sec-head">
        <span className="kicker">Player kills — match and accumulated stage</span>
        <label className="picker">
          <span className="lab">Match</span>
          <select value={shown} onChange={(e) => setMatch(e.target.value)}>
            {ids.map((id) => <option key={id} value={id}>{matchLabel(id)}</option>)}
          </select>
        </label>
      </div>

      <div className="rosters">
        {rows.map((t) => (
          <article key={t.id} className="roster">
            <h3>{t.name}</h3>
            <div className="roster-head" aria-hidden="true">
              <span>Player</span><span>Match</span><span>Stage</span>
            </div>
            <div className="roster-rows">
              {playersOf(t).map(([slot, name]) => (
                <div className="roster-row" key={slot}>
                  <b>{name}</b>
                  <span>{killsIn(results, shown, t.id, slot)}</span>
                  <i>{killsInStage(results, ids, t.id, slot)}</i>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
