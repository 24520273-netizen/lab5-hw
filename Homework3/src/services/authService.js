import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  getIdToken,
} from 'firebase/auth'

import { auth } from '../lib/firebase.js'

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider()

  return signInWithPopup(auth, provider)
}

export async function signOutUser() {
  return signOut(auth)
}

export function subscribeToAuthState(onUser, onError) {
  return onAuthStateChanged(auth, onUser, onError)
}

export async function getCurrentIdToken() {
  const user = auth.currentUser

  if (!user) {
    return null
  }

  return getIdToken(user, false)
}
