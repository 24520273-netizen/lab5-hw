import AuthPanel from './AuthPanel.jsx'
import {
  useAppState,
  useAppDispatch,
} from '../context/AppContexts.js'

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

  const activeRoom = ROOMS.find(
    (room) => room.id === state.activeRoom
  )

  const messages =
    state.messagesByRoom[state.activeRoom] ?? []

  function handleRoomChange(roomId) {
    dispatch({
      type: 'SET_ACTIVE_ROOM',
      roomId,
    })
  }

  return (
    <div className="chat-app">
      <header className="chat-app-header">
        <p className="chat-eyebrow">
          COMMUNITY MESSAGING
        </p>

        <h1>Homework 3 - Real-Time Chat</h1>

        <p>
          A multi-room discussion workspace.
        </p>
      </header>

      <div className="chat-auth-container">
        <AuthPanel />
      </div>

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <h2>Chat Rooms</h2>

          <nav aria-label="Chat rooms">
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                className={
                  state.activeRoom === room.id
                    ? 'room-button active'
                    : 'room-button'
                }
                aria-pressed={
                  state.activeRoom === room.id
                }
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
                        {message.createdAt}
                      </time>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>

          <footer className="chat-footer">
            <p>
              Real-time messaging
              will be enabled in later steps.
            </p>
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
