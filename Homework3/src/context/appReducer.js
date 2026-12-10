export const ROOM_IDS = Object.freeze([
  'appeal-hub',
  'hen-ho-nhung-khong-yeu',
])

export const initialState = {
  activeRoom: 'appeal-hub',

  messagesByRoom: {
    'appeal-hub': [],
    'hen-ho-nhung-khong-yeu': [],
  },

  authUser: null,
  authLoading: true,
  loading: false,
  error: null,
  connectionStatus: 'disconnected',
  drawerOpen: false,
}

function isValidRoom(roomId) {
  return ROOM_IDS.includes(roomId)
}

function isValidMessage(message, roomId) {
  return (
    message !== null &&
    typeof message === 'object' &&
    typeof message._id === 'string' &&
    message._id.length > 0 &&
    message.roomId === roomId
  )
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'SET_ACTIVE_ROOM': {
      if (
        !isValidRoom(action.roomId) ||
        action.roomId === state.activeRoom
      ) {
        return state
      }

      return {
        ...state,
        activeRoom: action.roomId,
        drawerOpen: false,
        error: null,
      }
    }

    case 'APPEND_MESSAGE': {
      const { roomId, message } = action

      if (!isValidRoom(roomId)) {
        return state
      }

      if (!isValidMessage(message, roomId)) {
        return state
      }

      const currentMessages = state.messagesByRoom[roomId]

      const alreadyExists = currentMessages.some(
        (item) => item._id === message._id
      )

      if (alreadyExists) {
        return state
      }

      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: [...currentMessages, message],
        },
      }
    }

    case 'SET_ROOM_MESSAGES': {
      const { roomId, messages } = action

      if (!isValidRoom(roomId) || !Array.isArray(messages)) {
        return state
      }

      const existing = state.messagesByRoom[roomId]

      const merged = new Map()

      for (const message of messages) {
        if (isValidMessage(message, roomId)) {
          merged.set(message._id, message)
        }
      }

      for (const message of existing) {
        if (isValidMessage(message, roomId)) {
          merged.set(message._id, message)
        }
      }

      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: [...merged.values()],
        },
      }
    }

    case 'SET_AUTH_USER':
      return {
        ...state,
        authUser: action.user,
      }

    case 'SET_AUTH_LOADING':
      return {
        ...state,
        authLoading: Boolean(action.loading),
      }

    case 'SET_LOADING':
      return {
        ...state,
        loading: Boolean(action.loading),
      }

    case 'SET_ERROR':
      return {
        ...state,
        error: action.error,
      }

    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        connectionStatus: action.status,
      }

    case 'SET_DRAWER_OPEN':
      return {
        ...state,
        drawerOpen: Boolean(action.open),
      }

    default:
      return state
  }
}
