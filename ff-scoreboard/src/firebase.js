import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: 'free-fire-2026.firebaseapp.com',
  databaseURL: 'https://free-fire-2026-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'free-fire-2026',
  storageBucket: 'free-fire-2026.firebasestorage.app',
  messagingSenderId: '467644725948',
  appId: import.meta.env.VITE_APP_ID,
}

export const configured = true
const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
export const auth = getAuth(app)
