import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import ChatWorkspace from '../components/ChatWorkspace.jsx'
import {
  AppStateContext,
  AppDispatchContext,
} from '../context/AppContexts.js'
import { initialState } from '../context/appReducer.js'
import {
  getRoomMessages,
  sendRoomMessage,
} from '../services/chatApiService.js'

vi.mock('../components/AuthPanel.jsx', () => ({
  default: () => <div>Auth Panel Mock</div>,
}))

vi.mock('../services/chatApiService.js', () => ({
  getRoomMessages: vi.fn(),
  sendRoomMessage: vi.fn(),
}))

const storedMessage = {
  _id: 'message-001',
  roomId: 'appeal-hub',
  senderName: 'Test User',
  text: 'Hello realtime',
}

function makeState(overrides = {}) {
  return {
    ...initialState,
    authUser: {
      uid: 'test-user',
      displayName: 'Test User',
    },
    authLoading: false,
    ...overrides,
  }
}

function WorkspaceWrapper({ state, dispatch }) {
  return (
    <AppDispatchContext.Provider value={dispatch}>
      <AppStateContext.Provider value={state}>
        <ChatWorkspace />
      </AppStateContext.Provider>
    </AppDispatchContext.Provider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  getRoomMessages.mockResolvedValue([])
  sendRoomMessage.mockResolvedValue(storedMessage)
})

afterEach(cleanup)

describe('Step 7 - Chat Workspace API Integration', () => {
  it('loads history for the active room', async () => {
    const dispatch = vi.fn()

    render(
      <WorkspaceWrapper
        state={makeState()}
        dispatch={dispatch}
      />
    )

    await waitFor(() => {
      expect(getRoomMessages).toHaveBeenCalledWith(
        'appeal-hub',
        { signal: expect.any(AbortSignal) }
      )
    })

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'SET_ROOM_MESSAGES',
        roomId: 'appeal-hub',
        messages: [],
      })
    })
  })

  it('aborts the previous request when switching rooms', () => {
    getRoomMessages.mockImplementation(
      () => new Promise(() => {})
    )

    const dispatch = vi.fn()

    const view = render(
      <WorkspaceWrapper
        state={makeState()}
        dispatch={dispatch}
      />
    )

    const firstSignal =
      getRoomMessages.mock.calls[0][1].signal

    view.rerender(
      <WorkspaceWrapper
        state={makeState({
          activeRoom: 'hen-ho-nhung-khong-yeu',
        })}
        dispatch={dispatch}
      />
    )

    expect(firstSignal.aborted).toBe(true)

    expect(getRoomMessages).toHaveBeenCalledWith(
      'hen-ho-nhung-khong-yeu',
      { signal: expect.any(AbortSignal) }
    )
  })

  it('sends a message and dispatches the saved result', async () => {
    const dispatch = vi.fn()

    render(
      <WorkspaceWrapper
        state={makeState()}
        dispatch={dispatch}
      />
    )

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Message' }),
      { target: { value: 'Hello realtime' } }
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Send Message',
      })
    )

    await waitFor(() => {
      expect(sendRoomMessage).toHaveBeenCalledWith(
        'appeal-hub',
        'Hello realtime'
      )
    })

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'APPEND_MESSAGE',
        roomId: 'appeal-hub',
        message: storedMessage,
      })
    })
  })

  it('disables sending when signed out', () => {
    const dispatch = vi.fn()

    render(
      <WorkspaceWrapper
        state={makeState({ authUser: null })}
        dispatch={dispatch}
      />
    )

    const button = screen.getByRole('button', {
      name: 'Send Message',
    })

    expect(button.disabled).toBe(true)
  })
})
