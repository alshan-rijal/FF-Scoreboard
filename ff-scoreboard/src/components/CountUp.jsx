import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

/** A number that counts up (or down) from its previous value to the new one. */
export default function CountUp({ value }) {
  const still = useReducedMotion()
  const [shown, setShown] = useState(value)
  const from = useRef(value)

  useEffect(() => {
    const start = from.current
    from.current = value
    if (start === value || still) {
      setShown(value)
      return
    }
    const controls = animate(start, value, {
      duration: .55,
      ease: 'easeOut',
      onUpdate: (v) => setShown(Math.round(v)),
    })
    return () => controls.stop()
  }, [value, still])

  return <>{shown}</>
}
