import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

const mocks = vi.hoisted(() => ({
  auth: { currentUser: null },
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
  getIdToken: vi.fn(),
  GoogleAuthProvider: vi.fn(function GoogleAuthProvider() {
    this.providerId = 'google.com'
  }),
}))

vi.mock('../lib/firebase.js', () => ({
  auth: mocks.auth,
}))

vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: mocks.GoogleAuthProvider,
  signInWithPopup: mocks.signInWithPopup,
  signOut: mocks.signOut,
  onAuthStateChanged: mocks.onAuthStateChanged,
  getIdToken: mocks.getIdToken,
}))

import {
  signInWithGoogle,
  signOutUser,
  subscribeToAuthState,
  getCurrentIdToken,
} from '../services/authService.js'

beforeEach(() => {
  vi.clearAllMocks()
  mocks.auth.currentUser = null
})

describe('Step 4 - Firebase authentication service', () => {
  it('signs in with Google using the modular SDK', async () => {
    const result = {
      user: { uid: 'user-001', displayName: 'Test User' },
    }

    mocks.signInWithPopup.mockResolvedValue(result)

    await expect(signInWithGoogle()).resolves.toEqual(result)

    expect(mocks.GoogleAuthProvider).toHaveBeenCalledOnce()

    expect(mocks.signInWithPopup).toHaveBeenCalledWith(
      mocks.auth,
      expect.objectContaining({ providerId: 'google.com' })
    )
  })

  it('propagates Google popup authentication errors', async () => {
    const error = new Error('Popup closed')

    mocks.signInWithPopup.mockRejectedValue(error)

    await expect(signInWithGoogle()).rejects.toThrow(
      'Popup closed'
    )
  })

  it('signs out the authenticated user', async () => {
    mocks.signOut.mockResolvedValue(undefined)

    await signOutUser()

    expect(mocks.signOut).toHaveBeenCalledWith(mocks.auth)
  })

  it('subscribes to auth state and returns an unsubscribe function', () => {
    const onUser = vi.fn()
    const onError = vi.fn()
    const unsubscribe = vi.fn()

    mocks.onAuthStateChanged.mockReturnValue(unsubscribe)

    const stop = subscribeToAuthState(onUser, onError)

    expect(mocks.onAuthStateChanged).toHaveBeenCalledWith(
      mocks.auth,
      onUser,
      onError
    )

    expect(stop).toBe(unsubscribe)

    stop()

    expect(unsubscribe).toHaveBeenCalledOnce()
  })

  it('returns null when no user is authenticated', async () => {
    await expect(getCurrentIdToken()).resolves.toBeNull()

    expect(mocks.getIdToken).not.toHaveBeenCalled()
  })

  it('retrieves the current Firebase ID token', async () => {
    const user = { uid: 'user-001' }

    mocks.auth.currentUser = user
    mocks.getIdToken.mockResolvedValue('firebase-test-token')

    await expect(getCurrentIdToken()).resolves.toBe(
      'firebase-test-token'
    )

    expect(mocks.getIdToken).toHaveBeenCalledWith(
      user,
      false
    )
  })
})
