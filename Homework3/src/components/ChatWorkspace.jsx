import { useEffect, useRef, useState } from 'react'
import AuthPanel from './AuthPanel.jsx'
import { formatMessageTime } from '../utils/messageTime.js'
import {
  useAppState,
  useAppDispatch,
} from '../context/AppContexts.js'
import {
  getRoomMessages,
  sendRoomMessage,
} from '../services/chatApiService.js'

const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu',
    description: 'Evidence verification and community discussion',
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    topic: 'Khiem & Huong Giang',
    description: 'Tactical discussion',
  },
]

export default function ChatWorkspace() {
  const state = useAppState()
  const dispatch = useAppDispatch()

  const [draft, setDraft] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState(null)

  const roomId = state.activeRoom
  const activeRoomRef = useRef(roomId)

  useEffect(() => {
    activeRoomRef.current = roomId
  }, [roomId])

  const signedInUserId = state.authUser?.uid

  const activeRoom = ROOMS.find(
    (room) => room.id === roomId
  )

  const messages = state.messagesByRoom[roomId] ?? []

  useEffect(() => {
    if (!signedInUserId) {
      return undefined
    }

    const controller = new AbortController()

    getRoomMessages(roomId, {
      signal: controller.signal,
    })
      .then((roomMessages) => {
        if (controller.signal.aborted) {
          return
        }

        dispatch({
          type: 'SET_ROOM_MESSAGES',
          roomId,
          messages: roomMessages,
        })
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          error?.name === 'AbortError'
        ) {
          return
        }

        setChatError(
          error instanceof Error
            ? error.message
            : 'Failed to load messages'
        )
      })

    return () => {
      controller.abort()
    }
  }, [roomId, signedInUserId, dispatch])

  function handleRoomChange(nextRoomId) {
  if (nextRoomId === roomId) {
    dispatch({
      type: 'SET_DRAWER_OPEN',
      open: false,
    })
    return
  }

    setDraft('')
    setChatError(null)

    dispatch({
      type: 'SET_ACTIVE_ROOM',
      roomId: nextRoomId,
    })
  }

  async function handleSendMessage(event) {
    event.preventDefault()

    const text = draft.trim()

    if (
      !signedInUserId ||
      isSending ||
      text.length === 0 ||
      text.length > 2000
    ) {
      return
    }

    const sendingRoomId = roomId

    setIsSending(true)
    setChatError(null)

    try {
      const message = await sendRoomMessage(
        sendingRoomId,
        text
      )

      dispatch({
        type: 'APPEND_MESSAGE',
        roomId: sendingRoomId,
        message,
      })

      if (activeRoomRef.current === sendingRoomId) {
        setDraft((current) =>
          current.trim() === text ? '' : current
        )
      }
    } catch (error) {
      if (activeRoomRef.current === sendingRoomId) {
        setChatError(
          error instanceof Error
            ? error.message
            : 'Failed to send message'
        )
      }
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="chat-app">
      <header className="chat-app-header">
        <p className="chat-eyebrow">
          COMMUNITY MESSAGING
        </p>

        <h1>Homework 3 - Real-Time Chat</h1>

        <p>A multi-room discussion workspace.</p>
      </header>

      <div className="chat-auth-container">
        <AuthPanel />
      </div>

      <div className="chat-layout">
       <aside className="chat-sidebar">
  <h2>Chat Rooms</h2>

  <button
    type="button"
    className="room-drawer-toggle"
    aria-label="Toggle chat rooms"
    aria-controls="chat-room-navigation"
    aria-expanded={state.drawerOpen}
    onClick={() =>
      dispatch({
        type: 'SET_DRAWER_OPEN',
        open: !state.drawerOpen,
      })
    }
  >
    {state.drawerOpen ? 'Hide Rooms' : 'Show Rooms'}
  </button>

  <nav
    id="chat-room-navigation"
    aria-label="Chat rooms"
    data-open={state.drawerOpen}
  >
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                className={
                  roomId === room.id
                    ? 'room-button active'
                    : 'room-button'
                }
                aria-pressed={roomId === room.id}
                onClick={() =>
                  handleRoomChange(room.id)
                }
              >
                {room.name}
              </button>
            ))}
          </nav>
        </aside>

        <main className="chat-main">
          <header className="room-header">
            <p className="chat-eyebrow">
              ACTIVE ROOM
            </p>

            <h2>{activeRoom.name}</h2>

            <p className="room-topic">
              {activeRoom.topic}
            </p>

            <p className="room-description">
              {activeRoom.description}
            </p>
          </header>

          <section
            className="room-messages"
            role="region"
            aria-label="Room messages"
          >
            {messages.length === 0 ? (
              <p className="empty-message">
                No messages yet in this room.
              </p>
            ) : (
              <ol className="message-list">
                {messages.map((message) => (
                  <li
                    key={message._id}
                    className="message-item"
                  >
                    <strong>
                      {message.senderName ?? 'Unknown'}
                    </strong>

                    <p>{message.text}</p>

                    {message.createdAt && (
                      <time dateTime={message.createdAt}>
                        {formatMessageTime(message.createdAt)}
                      </time>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>

          <footer className="chat-footer">
            <form
              className="chat-composer"
              onSubmit={handleSendMessage}
            >
              <label htmlFor="chat-message-input">
                Message
              </label>

              <textarea
                id="chat-message-input"
                name="message"
                value={draft}
                onChange={(event) =>
                  setDraft(event.target.value)
                }
                maxLength={2000}
                rows={3}
                placeholder={
                  signedInUserId
                    ? 'Write a message...'
                    : 'Sign in to send messages'
                }
                disabled={!signedInUserId || isSending}
              />

              <button
                type="submit"
                disabled={
                  !signedInUserId ||
                  isSending ||
                  draft.trim().length === 0
                }
              >
                {isSending ? 'Sending...' : 'Send Message'}
              </button>
            </form>

            {chatError && (
              <p className="auth-error" role="alert">
                {chatError}
              </p>
            )}

            <p className="chat-disclaimer">
              Community discussions are unverified
              user-generated content.
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
