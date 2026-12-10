import DualInterface from './components/DualInterface.jsx'
import useWebMcpTools from './hooks/useWebMcpTools.js'
import AppProvider from './context/AppProvider.jsx'
import EvidencePreview from './components/EvidencePreview.jsx'
import EvidenceLoader from './components/EvidenceLoader.jsx'
import './App.css'

function AppContent() {
  const webmcpStatus = useWebMcpTools()

  const messages = {
    registered: '3 WebMCP tool contracts registered. Execution is pending Steps 6-8.',
    registering: 'Registering WebMCP tool contracts...',
    unavailable: 'WebMCP is not available in this browser. Human interface remains available.',
    error: 'WebMCP registration failed. Human interface remains available.',
  }

  return (
    <main className="app-shell">
      <div className="app-content">
        <p className="eyebrow">UIT / LAB 5 / HOMEWORK 2</p>

        <h1>Agentic WebMCP Evidence & Chat Copilot</h1>

        <p className="description">
          Dual-interface evidence telemetry and community appeal system.
        </p>

        <section className="status-panel" aria-label="Browser compatibility">
          <h2>WebMCP Compatibility</h2>

          <p role="status">
            {messages[webmcpStatus]}
          </p>
        </section>

        <EvidenceLoader />
        <EvidencePreview />
        <DualInterface />

        <p className="footnote">
          Telemetry queries, ban timeline comparison and community appeal
          drafting will be implemented in subsequent steps.
        </p>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
