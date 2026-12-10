import { useSyncExternalStore } from 'react'
import {
  listStagedAppeals,
  subscribeStagedAppeals,
} from '../services/appealStage.js'

export default function AppealDraftPreview() {
  const drafts = useSyncExternalStore(
    subscribeStagedAppeals,
    listStagedAppeals,
    listStagedAppeals
  )

  return (
    <section className="dual-card" aria-labelledby="appeal-title">
      <div className="dual-card-header">
        <h2 id="appeal-title">Appeal Draft Preview</h2>
        <span className="dual-pill">
          {drafts.length} staged
        </span>
      </div>

      <p className="dual-description">
        Local drafts only. Nothing is submitted or published.
        Native WebMCP staging remains blocked without trusted consent.
      </p>

      {drafts.length === 0 ? (
        <p className="dual-empty">
          No staged drafts. This is expected when native consent
          is unavailable.
        </p>
      ) : (
        <ul className="draft-list">
          {drafts.map(draft => (
            <li key={draft.id} className="draft-item">
              <strong>{draft.id}</strong>

              <p>{draft.summary}</p>

              <p className="draft-metadata">
                Reel: {draft.reelId}
              </p>

              <p className="draft-metadata">
                {draft.sourceVerified
                  ? 'Verified source metadata'
                  : 'Synthetic evidence / unverified source'}
              </p>

              {draft.sources.length > 0 && (
                <div>
                  <strong>References</strong>
                  <ul>
                    {draft.sources.map((source, index) => (
                      <li key={`${draft.id}-${index}`}>
                        {source}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="draft-disclaimer">
                {draft.disclaimer}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
