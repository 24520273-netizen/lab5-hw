# Homework 3 - Code Contract

## 1. Project Scope

Build a production-ready multi-room realtime chat application.

Exactly two rooms are supported:

| ID | Name | Purpose |
|---|---|---|
| appeal-hub | Community Appeal Hub | Evidence verification and community discussion |
| hen-ho-nhung-khong-yeu | Hen Ho Nhung Khong Yeu | Tactical discussion for Khiem and Huong Giang |

Room A is associated with #JusticeForHimassTanVuu.

Conversation content is user-generated and unverified.
The application must not present allegations as established facts.

## 2. Technology

Frontend:
- React 19
- Vite
- Firebase Modular SDK
- pusher-js
- Native CSS

Backend:
- Express 5
- Firebase Admin SDK
- Mongoose 8
- MongoDB Change Streams
- Pusher Channels

Testing:
- Vitest
- jsdom
- Testing Library
- Supertest
- ESLint
- Lighthouse
- Chrome DevTools

## 3. State Architecture

Required files:

- src/context/appReducer.js
- src/context/AppProvider.jsx

Use pure appReducer(state, action).

State includes:

- activeRoom
- messagesByRoom
- authentication state
- loading state
- error state
- connection state
- drawer state

Use separate AppStateContext and AppDispatchContext.

Required actions include:

- SET_ACTIVE_ROOM
- SET_ROOM_MESSAGES
- APPEND_MESSAGE
- SET_AUTH_USER
- SET_LOADING
- SET_ERROR
- SET_CONNECTION_STATUS

Reducer rules:

- Never mutate existing state.
- Never perform API calls inside reducer.
- Never modify the previous room's messages.
- Deduplicate using stable message _id.
- Ignore stale history results for obsolete requests.
- Use AbortController in history-fetching effects.

## 4. Firebase Authentication

Required file:

src/lib/firebase.js

Use:

- initializeApp
- getAuth
- GoogleAuthProvider
- signInWithPopup

Support:

- Google Sign-In
- Sign-Out
- Auth state changes
- Firebase ID token retrieval
- Authentication loading and error states

Client Firebase configuration uses VITE_ environment variables.

Never use Firebase v8 namespace APIs.

Client-provided senderUid, senderName, or role
must never be treated as authenticated identity.

## 5. Firebase Backend Guard

Required file:

server/middleware/verifyFirebaseToken.js

Workflow:

1. Read Authorization header.
2. Require Bearer token format.
3. Return HTTP 401 when the token is missing.
4. Verify the ID token using Firebase Admin.
5. Attach verified claims to req.user.
6. Continue to the protected route.
7. Return HTTP 401 for invalid or expired tokens.

Only verified user claims determine sender identity.

Private Pusher authorization endpoints must also be protected
if private channels are selected.

Pusher-managed WebSocket handshakes cannot be treated as
Express WebSocket handshakes.

## 6. MongoDB Message Contract

Required file:

server/models/Message.js

Schema fields:

- roomId: required string
- senderUid: required string
- senderName: required string
- role: server-controlled string
- text: required string
- timestamps: true

Validation:

- roomId must match one of the two supported rooms.
- Message text is trimmed.
- Empty messages are rejected.
- Maximum message length is 2000 characters.
- Sender identity is derived from verified token claims.
- Client-supplied role cannot grant privileges.

Index:

{ roomId: 1, createdAt: -1, _id: -1 }

MongoDB is the source of truth for message history.

Use Mongoose 8 with async/await.

Do not use obsolete connection options.

## 7. REST API Contract

GET /api/v2/rooms

Return exactly two supported rooms.

GET /api/v2/rooms/:roomId/messages

Return validated room history.

POST /api/v2/rooms/:roomId/messages

Requires Firebase Bearer token.

Request body:

{
  "text": "Message content"
}

The backend determines senderUid and senderName.

Response and error status behavior:

- 200: Successful GET.
- 201: Successful message creation.
- 400: Invalid input.
- 401: Missing or invalid authentication.
- 404: Unsupported room.
- 500: Unexpected server error.

Validate roomId and message body.

Use a configured CORS allowlist.

The POST route stores the message but does not also
broadcast the same event directly.

## 8. MongoDB Change Stream Contract

Required file:

server/changeStream.js

Use Message.watch(...) with a $match pipeline
for insert operations.

For each insertion:

1. Read change.fullDocument.
2. Validate the room identifier.
3. Build a serializable message payload.
4. Convert _id to string.
5. Broadcast to the correct Pusher channel.

Event name:

new-message

Channel naming:

room-${roomId}

Event payload includes:

- _id
- roomId
- senderUid
- senderName
- text
- createdAt

The stream is started during backend initialization,
not once per HTTP request.

Handle errors and support safe stream recovery.

Close the stream during graceful shutdown.

A single backend broadcaster instance is the
deployment assumption for this homework.

## 9. Pusher Client Lifecycle

Required file:

src/hooks/useRoomRealtime.js

Use:

- import.meta.env.VITE_PUSHER_KEY
- import.meta.env.VITE_PUSHER_CLUSTER

Subscribe to:

room-${roomId}

Listen for:

new-message

Dispatch:

APPEND_MESSAGE

Effect dependencies:

[roomId, enabled]

Do not include messages in the dependency array.

Cleanup obligations:

- channel.unbind('new-message', handleMessage)
- client.unsubscribe(channelName)
- Keep the singleton Pusher client alive across room changes.

Maintain one active WebSocket connection per client
through 20+ consecutive messages.

Do not reconnect after each received message.

Verify cleanup on room changes, unmount,
rapid switching, and React StrictMode.

Different browser tabs may maintain separate connections.

## 10. History and Realtime Concurrency

Fetch history with AbortController.

Prevent obsolete room responses from updating
a different active room.

Deduplicate fetched and realtime messages using _id.

Merge history and incoming events without losing messages
that arrive while the fetch is in progress.

No cross-room message leakage is permitted.

## 11. Responsive and Accessible UI

Required file:

src/styles/ChatWorkspace.css

Use CSS Container Queries:

container-type: inline-size;
container-name: chat-workspace;

@container chat-workspace (max-width: 600px)

Desktop:
- Multi-column workspace.

Narrow container:
- Stacked layout.
- Toggleable room drawer.

Accessibility:
- aria-expanded on drawer toggle.
- Properly hidden closed drawer.
- Keyboard navigation.
- Focus indicators.
- Semantic HTML.
- Accessible labels.
- aria-live="polite" for appropriate updates.
- Touch targets >= 44x44px.
- Chat text contrast >= 4.5:1.
- No horizontal overflow.
- Lighthouse Accessibility >= 95.

## 12. Environment and Secrets

Provide .env.example.

Ignore .env and real credential files.

Frontend variables use VITE_ only for public configuration.

Server secrets use process.env.

Never expose:

- MongoDB credentials
- Pusher secret
- Firebase Admin private key
- Service account credentials

Check staged files and Git history before pushing.

## 13. Deployment Contract

Frontend:
- Vercel or Netlify.

Backend:
- A supported long-running Node.js service.

Database:
- MongoDB Atlas or an equivalent replica set.

Realtime:
- Pusher Channels.

Authentication:
- Firebase Authentication.

Production must verify:

- HTTPS.
- Firebase authorized domains.
- Correct CORS origin.
- Database connectivity.
- Change Stream operation.
- Pusher communication.
- Two-session realtime messaging.
- Room isolation.
- WebSocket lifecycle.
- Lighthouse Accessibility >= 95.

Production verification completed on December 10, 2026.

Frontend: https://lab5-hw.vercel.app
Backend: https://homework3-api.onrender.com

User-confirmed production checks:
- Google Sign-In worked.
- MongoDB message persistence worked.
- Pusher real-time messaging worked across browser tabs.
- Mobile room drawer worked.

Lighthouse Accessibility: 100/100 in the
previously recorded audit. A separate production
Lighthouse measurement is not recorded here.
## 14. Quality Gates

- Tests written before implementation.
- RED results observed.
- GREEN results verified.
- ESLint passes.
- Production build succeeds.
- No unexpected console errors.
- Real-service integration tests completed.
- WebSocket stress test uses at least 20 messages.
- Accessibility verified.
- No secrets committed.

Do not substitute mocked tests for production proof.
