/* Broadcast sounds, played one after another so they never overlap. */

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='

let unlocked = false
let queue = Promise.resolve()

export const soundOn = () => unlocked

/** One click unlocks playback for the rest of the session. */
export function enableSound() {
  unlocked = true
  new Audio(SILENCE).play().catch(() => {})
}

// Sounds are keyed to the team's fixed id (team7 -> team7.mp3), never its name.
export const eliminatedSound = (teamId) => `/sounds/team${String(teamId).replace(/\D/g, '')}.mp3`
export const WINNER_SOUND = '/sounds/winner.mp3'

// shortcut: relies on the click that enabled sound to unlock the document; Safari
// needs a gesture per element. Route each play through an <audio> tag if that bites.
export function play(src) {
  if (!unlocked) {
    // Sound is per page load, so this fires on any screen where the button was never
    // clicked — including a second display showing / while the operator works on /control.
    console.warn(`Sound skipped (${src}): sound is off on this page. Click "Enable sound" in the nav bar.`)
    return
  }
  queue = queue.then(() => new Promise((done) => {
    const a = new Audio(src)
    let settled = false
    // A missing or undecodable file errors out and is otherwise dropped in silence,
    // which looks exactly like "elimination sounds don't play". Always name it.
    const finish = (why) => {
      if (settled) return
      settled = true
      if (why) console.warn(`Sound problem (${src}): ${why}`)
      done()
    }
    a.onended = () => finish()
    a.onerror = () => finish('failed to load — is it missing from public/sounds?')
    a.play().catch(() => finish('blocked by the browser — click "Enable sound" again'))
  }))
}
