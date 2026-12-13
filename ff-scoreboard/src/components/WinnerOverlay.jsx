import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import confetti from 'canvas-confetti'
import Trophy from './Trophy'
import { play, WINNER_SOUND } from '../utils/sounds'

const COLORS = ['#ffc53d', '#ff6a1a', '#fff5ea', '#a9a3c2']

/** Crowns a team over the scoreboard: trophy, confetti and winner.mp3. */
export default function WinnerOverlay({ data, onDone }) {
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone }, [onDone])

  useEffect(() => {
    if (!data) return
    play(WINNER_SOUND)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confetti({ particleCount: 180, spread: 100, origin: { y: .4 }, colors: COLORS })
    }
    const timer = setTimeout(() => done.current(), data.hold)
    return () => clearTimeout(timer)
  }, [data])

  if (!data) return null

  return (
    <motion.div className="crown" onClick={() => done.current()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="crown-card">
        <div className="champ-left">
          <p className="kicker">{data.kicker}</p>
          <h2 className="champ-title">{data.title}</h2>

          <div className="champ-team">
            <span className="champ-logo">
              {data.logo ? <img src={data.logo} alt="" /> : <>Team<br />logo</>}
            </span>
            <div>
              <div className="champ-name">{data.name}</div>
              <div className="champ-crown">{data.crown}</div>
            </div>
          </div>

          {data.players.length > 0 && <p className="champ-roster">{data.players.join(' / ')}</p>}

          <div className="champ-stats">
            {data.stats.map(([value, label]) => (
              <div className="champ-stat" key={label}><b>{value}</b><span>{label}</span></div>
            ))}
          </div>
        </div>
        <div className="champ-right"><Trophy /></div>
      </div>
    </motion.div>
  )
}
