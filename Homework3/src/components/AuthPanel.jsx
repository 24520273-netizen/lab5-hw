import { useEffect, useState } from 'react'
import {
  useAppState,
  useAppDispatch,
} from '../context/AppContexts.js'

import {
  signInWithGoogle,
  signOutUser,
  subscribeToAuthState,
} from '../services/authService.js'

export default function AuthPanel() {
  const state = useAppState()
  const dispatch = useAppDispatch()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(
      (user) => {
        const authUser = user
          ? {
              uid: user.uid,
              displayName:
                user.displayName ?? user.email ?? 'User',
              email: user.email ?? null,
              photoURL: user.photoURL ?? null,
            }
          : null

        dispatch({
          type: 'SET_AUTH_USER',
          user: authUser,
        })

        dispatch({
          type: 'SET_AUTH_LOADING',
          loading: false,
        })

        dispatch({
          type: 'SET_ERROR',
          error: null,
        })
      },
      (error) => {
        dispatch({
          type: 'SET_AUTH_LOADING',
          loading: false,
        })

        dispatch({
          type: 'SET_ERROR',
          error:
            error instanceof Error
              ? error.message
              : 'Authentication unavailable',
        })
      }
    )

    return () => {
      unsubscribe()
    }
  }, [dispatch])

  async function handleSignIn() {
    if (busy) return

    setBusy(true)
    dispatch({ type: 'SET_ERROR', error: null })

    try {
      await signInWithGoogle()
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        error:
          error instanceof Error
            ? error.message
            : 'Google Sign-In failed',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    if (busy) return

    setBusy(true)
    dispatch({ type: 'SET_ERROR', error: null })

    try {
      await signOutUser()
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        error:
          error instanceof Error
            ? error.message
            : 'Sign-Out failed',
      })
    } finally {
      setBusy(false)
    }
  }

  if (state.authLoading) {
    return (
      <section className="auth-panel" aria-label="Authentication">
        <p role="status">Checking authentication...</p>
      </section>
    )
  }

  return (
    <section className="auth-panel" aria-label="Authentication">
      <div className="auth-content">
        {state.authUser ? (
          <>
            <p className="auth-user">
              Signed in as{' '}
              <strong>{state.authUser.displayName}</strong>
            </p>

            <button
              type="button"
              className="auth-button"
              onClick={handleSignOut}
              disabled={busy}
            >
              Sign Out
            </button>
          </>
        ) : (
          <button
            type="button"
            className="auth-button"
            onClick={handleSignIn}
            disabled={busy}
          >
            Sign in with Google
          </button>
        )}
      </div>

      {state.error && (
        <p className="auth-error" role="alert">
          {state.error}
        </p>
      )}
    </section>
  )
}
