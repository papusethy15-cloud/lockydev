import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Trim all env vars to remove any accidental whitespace/newlines
// that can occur when set via CLI echo commands
const trim = (v: string | undefined) => v?.trim().replace(/\r?\n/g, '') ?? ''

const firebaseConfig = {
  apiKey:            trim(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  // Use a clean trimmed projectId to construct authDomain — prevents %0D%0A in URL
  authDomain:        trim(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN)
                       || `${trim(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)}.firebaseapp.com`,
  projectId:         trim(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  storageBucket:     trim(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: trim(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  appId:             trim(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
  measurementId:     trim(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID),
}

// Only initialize Firebase if API key is present (prevents SSR build errors)
const hasConfig = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('undefined')
const app = hasConfig
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : (getApps().length ? getApp() : initializeApp({ ...firebaseConfig, apiKey: 'placeholder' }))

export const auth = getAuth(app)
export const db   = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
export default app
