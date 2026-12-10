import SafeUntrustedText from './SafeUntrustedText.jsx'
import { useMemo } from 'react'
import { useAppState, useAppDispatch } from '../context/useAppContext.js'
import { selectEvidenceView } from '../context/selectors.js'

export default function EvidencePreview() {
  const {
    reels,
    playerFilter,
    stageFilter,
    page,
    pageSize,
    loading,
    error,
  } = useAppState()

  const dispatch = useAppDispatch()

  const view = useMemo(
    () => selectEvidenceView({
      reels,
      playerFilter,
      stageFilter,
      page,
      pageSize,
    }),
    [reels, playerFilter, stageFilter, page, pageSize]
  )

  const players = useMemo(
    () => [...new Set(reels.map(reel => reel.player).filter(Boolean))].sort(),
    [reels]
  )

  const stages = useMemo(
    () => [...new Set(
      reels.map(reel => reel.tournamentStage).filter(Boolean)
    )].sort(),
    [reels]
  )

  return (
    <section className="preview-panel" aria-labelledby="preview-title">
      <h2 id="preview-title">Evidence Preview</h2>
      <p>Synthetic demo data; not verified tournament or official ban evidence.</p>

      <div className="evidence-filters">
        <label>
          Player
          <select
            value={playerFilter}
            onChange={event => dispatch({
              type: 'SET_PLAYER_FILTER',
              payload: event.target.value,
            })}
          >
            <option value="all">All players</option>
            {players.map(player => (
              <option key={player} value={player}>{player}</option>
            ))}
          </select>
        </label>

        <label>
          Tournament stage
          <select
            value={stageFilter}
            onChange={event => dispatch({
              type: 'SET_STAGE_FILTER',
              payload: event.target.value,
            })}
          >
            <option value="all">All stages</option>
            {stages.map(stage => (
              <option key={stage} value={stage}>{stage}</option>
            ))}
          </select>
        </label>
      </div>

      <p aria-live="polite">{view.total} records</p>

      {loading ? (
        <p role="status">Loading evidence...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : view.items.length === 0 ? (
        <p>No evidence records available yet.</p>
      ) : (
        <ul className="evidence-list">
          {view.items.map(reel => (
            <li key={reel._id} className="evidence-item">
              <strong><SafeUntrustedText text={reel.title} /></strong>
              <span>
                {reel.player} / {reel.tournamentStage}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="pagination">
        <button
          type="button"
          disabled={view.page <= 1}
          onClick={() => dispatch({
            type: 'SET_PAGE',
            payload: view.page - 1,
          })}
        >
          Previous page
        </button>

        <span>Page {view.page} of {view.totalPages}</span>

        <button
          type="button"
          disabled={view.page >= view.totalPages}
          onClick={() => dispatch({
            type: 'SET_PAGE',
            payload: view.page + 1,
          })}
        >
          Next page
        </button>
      </div>
    </section>
  )
}
