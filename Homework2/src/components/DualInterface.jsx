import ChatCopilot from './ChatCopilot.jsx'
import AppealDraftPreview from './AppealDraftPreview.jsx'
import './dualInterface.css'

export default function DualInterface() {
  return (
    <section className="dual-interface" aria-label="Human and agent interfaces">
      <div className="dual-interface-intro">
        <h2>Human & Agent Workspace</h2>
        <p>
          Human-readable evidence queries and native WebMCP
          discovery share the same read-only evidence service.
        </p>
      </div>

      <div className="dual-interface-grid">
        <ChatCopilot />
        <AppealDraftPreview />
      </div>

      <section className="dual-card agent-catalog" aria-labelledby="agent-title">
        <h2 id="agent-title">Agent Interface</h2>

        <p className="dual-description">
          Chrome-compatible WebMCP tools are registered through
          document.modelContext. Agent discovery does not grant permissions.
        </p>

        <ul className="agent-tool-list">
          <li>
            <strong>queryEvidenceTelemetry</strong>
            <span>Read-only FPS, recoil and synchronization data</span>
          </li>
          <li>
            <strong>compareBanTimeline</strong>
            <span>Read-only ban/handcam timeline comparison</span>
          </li>
          <li>
            <strong>draftCommunityAppeal</strong>
            <span>Mutation guarded by consent; native execution fails closed</span>
          </li>
        </ul>

        <p className="dual-description">
          Discovery: <a href="/llms.txt">llms.txt</a>
          {' · '}
          <a href="/robots.txt">robots.txt</a>
        </p>
      </section>
    </section>
  )
}
