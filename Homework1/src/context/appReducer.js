export const initialState = {
  reels: [],
  playerFilter: 'all',
  stageFilter: 'all',
  loading: false,
  error: null,
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PLAYER_FILTER':
      return { ...state, playerFilter: action.payload }

    case 'SET_STAGE_FILTER':
      return { ...state, stageFilter: action.payload }

    case 'SET_REELS':
      return { ...state, reels: action.payload }

    case 'SET_LOADING':
      return { ...state, loading: action.payload }

    case 'SET_ERROR':
      return { ...state, error: action.payload }

    default:
      return state
  }
}
