export const initialState = {
  reels: [],
  loading: false,
  error: null,
  playerFilter: 'all',
  stageFilter: 'all',
  page: 1,
  pageSize: 4,
  selectedReelId: null,
}

export function appReducer(state, action) {
  switch (action.type) {
    case 'SET_REELS':
      return {
        ...state,
        reels: [...action.payload],
      }

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      }

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      }

    case 'SET_PLAYER_FILTER':
      return {
        ...state,
        playerFilter: action.payload,
        page: 1,
      }

    case 'SET_STAGE_FILTER':
      return {
        ...state,
        stageFilter: action.payload,
        page: 1,
      }

    case 'SET_PAGE':
      if (!Number.isInteger(action.payload) || action.payload < 1) {
        return state
      }

      return {
        ...state,
        page: action.payload,
      }

    case 'SELECT_REEL':
      return {
        ...state,
        selectedReelId: action.payload,
      }

    default:
      return state
  }
}
