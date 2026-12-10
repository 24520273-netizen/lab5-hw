import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

const mocks = vi.hoisted(() => ({
  signInWithGoogle: vi.fn(),
  signOutUser: vi.fn(),
  subscribeToAuthState: vi.fn(),
}))

vi.mock('../services/authService.js', () => ({
  signInWithGoogle: mocks.signInWithGoogle,
  signOutUser: mocks.signOutUser,
  subscribeToAuthState: mocks.subscribeToAuthState,
}))

import AppProvider from '../context/AppProvider.jsx'
import AuthPanel from '../components/AuthPanel.jsx'

let onAuthUser
let onAuthError
let unsubscribe

function renderAuthPanel() {
  return render(
    <AppProvider>
      <AuthPanel />
    </AppProvider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()

  unsubscribe = vi.fn()

  mocks.subscribeToAuthState.mockImplementation(
    (onUser, onError) => {
      onAuthUser = onUser
      onAuthError = onError
      return unsubscribe
    }
  )
})

afterEach(cleanup)

describe('Step 4 - Authentication UI', () => {
  it('shows Google Sign-In for unauthenticated users', () => {
    renderAuthPanel()

    expect(
      screen.getByText('Checking authentication...')
    ).toBeInTheDocument()

    act(() => {
      onAuthUser(null)
    })

    expect(
      screen.getByRole('button', {
        name: 'Sign in with Google',
      })
    ).toBeInTheDocument()
  })

  it('displays authenticated user and supports sign out', async () => {
    mocks.signOutUser.mockResolvedValue(undefined)

    renderAuthPanel()

    act(() => {
      onAuthUser({
        uid: 'user-001',
        displayName: 'Test User',
      })
    })

    expect(screen.getByText('Test User')).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign Out',
      })
    )

    await waitFor(() => {
      expect(mocks.signOutUser).toHaveBeenCalledOnce()
    })
  })

  it('calls Firebase Google Sign-In', async () => {
    mocks.signInWithGoogle.mockResolvedValue({
      user: { uid: 'user-001' },
    })

    renderAuthPanel()

    act(() => {
      onAuthUser(null)
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign in with Google',
      })
    )

    await waitFor(() => {
      expect(mocks.signInWithGoogle).toHaveBeenCalledOnce()
    })
  })

  it('displays authentication errors', async () => {
    mocks.signInWithGoogle.mockRejectedValue(
      new Error('Popup closed')
    )

    renderAuthPanel()

    act(() => {
      onAuthUser(null)
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign in with Google',
      })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Popup closed')
  })

  it('handles auth observer errors', () => {
    renderAuthPanel()

    act(() => {
      onAuthError(new Error('Authentication unavailable'))
    })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Authentication unavailable'
    )
  })

  it('unsubscribes when unmounted', () => {
    const { unmount } = renderAuthPanel()

    expect(
      mocks.subscribeToAuthState
    ).toHaveBeenCalledOnce()

    unmount()

    expect(unsubscribe).toHaveBeenCalledOnce()
  })
})
