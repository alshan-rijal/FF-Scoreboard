import { useEffect, useState } from 'react'
import { onValue, ref } from 'firebase/database'
import { db } from '../firebase'

function usePath(path, fallback) {
  const [value, setValue] = useState(fallback)
  useEffect(() => onValue(ref(db, path), (s) => setValue(s.val() ?? fallback)), [path, fallback])
  return value
}

const EMPTY = {}

export default function useLiveData() {
  return {
    teams: usePath('teams', EMPTY),
    results: usePath('results', EMPTY),
    currentMatch: usePath('live/currentMatch', 'match1'),
  }
}
