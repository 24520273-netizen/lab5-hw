import { useMemo } from 'react'
import { useAppState, useAppDispatch } from '../context/useAppContext.js'
import { filterReels } from '../utils/filterReels.js'
import ReelCard from './ReelCard.jsx'

export default function EvidenceBrowser() {
  const {
    reels,
    playerFilter,
    stageFilter,
    loading,
    error,
  } = useAppState()

  const dispatch = useAppDispatch()

  const stages = useMemo(
    () => [...new Set(
      reels.map((reel) => reel.tournamentStage).filter(Boolean)
    )].sort(),
    [reels]
  )

  const visibleReels = useMemo(
    () => filterReels(reels, playerFilter, stageFilter),
    [reels, playerFilter, stageFilter]
  )

  function handleEndorsed(updatedReel) {
    dispatch({
      type: 'UPDATE_REEL',
      payload: updatedReel,
    })
  }

  return (
    <main id="main-content" className="reels-shell">
      <header className="page-header">
        <span className="eyebrow">TELEMETRY ARCHIVE / HW01</span>
        <h1>Telemetry Reels Archive</h1>
        <p>Explore clips by player and tournament stage.</p>
        <p className="disclaimer">
          Demo telemetry is synthetic and is not evidence of misconduct.
        </p>
      </header>

      <div className="marquee-window" role="note" aria-label="Archive notice">
        <div className="marquee-track">
          <span className="marquee-copy">
            TELEMETRY ARCHIVE • VERIFY SOURCES • DATA IS NOT PROOF OF MISCONDUCT •
          </span>
          <span className="marquee-copy" aria-hidden="true">
            TELEMETRY ARCHIVE • VERIFY SOURCES • DATA IS NOT PROOF OF MISCONDUCT •
          </span>
        </div>
      </div>

      <section className="filters-panel" aria-label="Evidence filters">
        <div className="filter-field">
          <label htmlFor="player-filter">Player</label>
          <select
            id="player-filter"
            value={playerFilter}
            onChange={(event) => dispatch({
              type: 'SET_PLAYER_FILTER',
              payload: event.target.value,
            })}
          >
            <option value="all">All players</option>
            <option value="Himass">Himass</option>
            <option value="TanVuu">TanVuu</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="stage-filter">Tournament stage</label>
          <select
            id="stage-filter"
            value={stageFilter}
            onChange={(event) => dispatch({
              type: 'SET_STAGE_FILTER',
              payload: event.target.value,
            })}
          >
            <option value="all">All stages</option>
            {stages.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section
        id="evidence-results"
        className="results-section"
        aria-label="Evidence results"
      >
        <div className="results-heading">
          <h2>Evidence Collection</h2>
          <p aria-live="polite">
            {visibleReels.length} reel{visibleReels.length === 1 ? '' : 's'} found
          </p>
        </div>

        {loading ? (
          <div className="empty-state" role="status">
            <h3>Loading evidence...</h3>
          </div>
        ) : error ? (
          <div className="empty-state" role="alert">
            <h3>Unable to load evidence.</h3>
            <p>{error}</p>
          </div>
        ) : visibleReels.length === 0 ? (
          <div className="empty-state" role="status">
            <h3>
              {reels.length === 0
                ? 'No reels available yet.'
                : 'No reels match the selected filters.'}
            </h3>
            <p>
              {reels.length === 0
                ? 'Evidence will appear after the API is connected.'
                : 'Try changing the player or tournament stage.'}
            </p>
          </div>
        ) : (
          <div className="reels-feed" aria-label="Vertical reels feed">
            {visibleReels.map((reel) => (
              <ReelCard
                key={reel._id}
                reel={reel}
                onEndorsed={handleEndorsed}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
