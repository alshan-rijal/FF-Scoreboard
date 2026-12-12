import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { AnimatePresence, motion } from 'motion/react'
import { db } from '../firebase'
import useLiveData from '../hooks/useLiveData'
import { rankTeams } from '../utils/scoring'

// Loads src/assets/logo.png only if the file exists
const logo = Object.values(
  import.meta.glob('../assets/logo.png', { eager: true, import: 'default' }),
)[0]

export default function BigScreen() {
  const { teams, results, currentMatch } = useLiveData()
  const [queue, setQueue] = useState([])
  const [sound, setSound] = useState(false)
  const rows = rankTeams(teams, results, currentMatch)
  const out = queue[0]

  useEffect(() => {
    let before = null
    return onValue(ref(db, `results/${currentMatch}`), (snap) => {
      const data = snap.val() || {}
      const dead = Object.keys(data).filter((id) => data[id].alive === false)
      if (before) {
        const fresh = dead.filter((id) => !before.has(id))
        if (fresh.length) setQueue((q) => [...q, ...fresh])
      }
      before = new Set(dead)
    })
  }, [currentMatch])

  useEffect(() => {
    if (!out) return
    if (sound) new Audio('/sounds/eliminated.mp3').play().catch(() => {})
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), 3000)
    return () => clearTimeout(timer)
  }, [out, sound])

  return (
    <main className="screen">
      <header>
        {logo && <img src={logo} alt="Tournament logo" />}
        <h1>Live standings</h1>
        <span>{currentMatch.replace('match', 'Match ')}</span>
        {!sound && <button onClick={() => setSound(true)}>Turn on sound</button>}
      </header>

      <div className="row head">
        <span>Rank</span><span>Team</span><span>Booyah</span>
        <span>Kills</span><span>Place</span><span>Total</span>
      </div>
      {rows.map((t, i) => (
        <motion.div layout key={t.id}
          className={`row ${i === 0 ? 'leader' : ''} ${t.alive ? '' : 'out'}`}>
          <span>{i + 1}</span><span>{t.name}</span><span>{t.booyahs}</span>
          <span>{t.kills}</span><span>{t.place}</span><strong>{t.total}</strong>
        </motion.div>
      ))}

      <AnimatePresence>
        {out && (
          <motion.div key={out} className="banner"
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}>
            {teams[out]?.name} eliminated
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
