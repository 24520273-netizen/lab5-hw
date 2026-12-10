# Homework 3 — Real-Time Multi-Room Chat

A real-time, production-deployed chat application using React, Express, MongoDB Atlas, Firebase Authentication, and Pusher Channels.

## Live application

- **Frontend:** https://lab5-hw.vercel.app
- **Backend health check:** https://homework3-api.onrender.com/api/health
- **Source:** https://github.com/24520273-netizen/lab5-hw/tree/master/Homework3

## Features

- Firebase Google sign-in and sign-out.
- Exactly two chat rooms with independent message histories.
- MongoDB Atlas persistence through an Express REST API.
- Firebase Admin verification for authenticated message creation.
- MongoDB Change Streams broadcasting inserts through Pusher Channels.
- Room-scoped subscriptions and message deduplication by `_id`.
- Responsive interface with a named CSS Container Query at 600px.
- Accessible, keyboard-friendly controls and 44px minimum button heights.
- Message times displayed in the `Asia/Ho_Chi_Minh` time zone.

## Chat rooms

| Room ID | Display name |
| --- | --- |
| `appeal-hub` | Community Appeal Hub |
| `hen-ho-nhung-khong-yeu` | Hen Ho Nhung Khong Yeu |

## Architecture

```text
React + Vite (Vercel)
  |             ^
  | REST API    | Pusher event: new-message
  v             |
Express (Render)                Pusher Channels
  |                                ^
  | Firebase Admin ID-token check  |
  |                                |
  v                                |
MongoDB Atlas ---------------------+
       MongoDB Change Streams (insert only)
```

Messages are stored in MongoDB before being broadcast. The backend publishes `new-message` on `room-${roomId}`; React subscribes to the active room and deduplicates messages using their MongoDB `_id`.

## Requirements

- Node.js and npm.
- MongoDB Atlas cluster supporting Change Streams.
- Firebase project with Google sign-in and Firebase Admin credentials.
- Pusher Channels application.

## Local development

From the `Homework3` directory, install dependencies:

```bash
npm ci
```

Create `.env.local` for the Vite frontend (use your own values):

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_PUSHER_KEY=your_pusher_public_key
VITE_PUSHER_CLUSTER=ap1
VITE_API_BASE_URL=http://localhost:3001/api/v2
```

Create `.env` for the Express backend:

```dotenv
MONGODB_URI=your_mongodb_connection_string
FIREBASE_PROJECT_ID=your_firebase_project_id
PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_public_key
PUSHER_SECRET=your_pusher_server_secret
PUSHER_CLUSTER=ap1
FRONTEND_ORIGIN=http://localhost:5173
PORT=3001
```

Firebase Admin uses Application Default Credentials or `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. For local development, keep your Firebase service-account JSON **outside the repository** and set `GOOGLE_APPLICATION_CREDENTIALS` to its absolute path in the server terminal.

Start the backend:

```bash
npm run server
```

In a separate terminal, start the Vite frontend:

```bash
npm run dev
```

Visit http://localhost:5173. If Windows reports `EPERM` during `npm ci`, stop any running Vite/Node processes and temporarily pause OneDrive synchronization before retrying.

## REST API

| Method | Endpoint | Purpose | Authentication |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Health check | No |
| `GET` | `/api/v2/rooms` | List available rooms | No |
| `GET` | `/api/v2/rooms/:roomId/messages` | Load recent room messages | No |
| `POST` | `/api/v2/rooms/:roomId/messages` | Create a message | Firebase ID token |
| `GET` | `/api/v2/auth/me` | Return verified user identity | Firebase ID token |

Authenticated requests send `Authorization: Bearer <firebase-id-token>`. The backend derives sender identity and role from trusted server-side information, rather than accepting client-supplied sender fields.

## Tests and verification

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev
```

Development verification included **99 automated tests**, a recorded Lighthouse Accessibility score of **100/100**, a 20-message realtime load test without WebSocket connection growth, and production messaging across two browser tabs without reloading.

## Production deployment

The Git repository root is `Lab5-HW`; set the service root directory to **`Homework3`**.

**Render (backend):**

- Build command: `npm ci`.
- Start command: `npm run server`.
- Provide `MONGODB_URI`, Pusher server variables, and Firebase Admin credentials as environment variables or secret files.
- Set `FRONTEND_ORIGIN=https://lab5-hw.vercel.app`.
- Add Render's outbound IP ranges to MongoDB Atlas Network Access as appropriate.

**Vercel (frontend):**

- Framework: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Set `VITE_API_BASE_URL=https://homework3-api.onrender.com/api/v2` and the public Firebase/Pusher `VITE_` variables.
- Add `lab5-hw.vercel.app` to Firebase Authentication authorized domains.

Frontend `VITE_` variables are bundled into public JavaScript. **Never expose** `MONGODB_URI`, `PUSHER_SECRET`, Firebase Admin JSON, or private keys through Vite or Git.

## Security and operational limitations

- Firebase Admin validates ID tokens for message writes; CORS restricts the configured browser origin but is **not** a substitute for authentication.
- Pusher room channels are public; do not use them for confidential conversations.
- The MongoDB driver **6.22.0** update mitigates the reported timeout advisory. A remaining SRV-validation advisory affects vulnerable driver versions; this deployment uses a **non-SRV `mongodb://` URI** as a mitigation, not a full dependency-level patch. `npm audit` may still report critical findings. Reassess driver updates when compatible with the Mongoose 8 requirement.
- Render's free web service may sleep during inactivity, interrupting Change Stream monitoring and delaying the first request after idle time.
