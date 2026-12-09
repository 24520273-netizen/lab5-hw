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

    case 'UPDATE_REEL':
      return {
        ...state,
        reels: state.reels.map((reel) =>
          reel._id === action.payload._id
            ? { ...reel, ...action.payload }
            : reel
        ),
      }

    case 'SET_LOADING':
      return { ...state, loading: action.payload }

    case 'SET_ERROR':
      return { ...state, error: action.payload }

    default:
      return state
  }
}

