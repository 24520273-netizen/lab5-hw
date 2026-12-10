import { useEffect, useRef, useState } from 'react'
import { getReadOnlyCopilotReply } from '../agent/copilotEngine.js'

export default function ChatCopilot() {
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([
    {
      id: 0,
      role: 'assistant',
      text: 'Evidence helper ready. Type help to view read-only commands.',
    },
  ])
  const [busy, setBusy] = useState(false)

  const nextId = useRef(0)
  const activeRequest = useRef(null)

  useEffect(() => {
    return () => activeRequest.current?.abort()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()

    const question = input.trim()

    if (!question || busy) return

    const controller = new AbortController()
    activeRequest.current = controller

    setHistory(current => [
      ...current,
      { id: ++nextId.current, role: 'user', text: question },
    ])

    setInput('')
    setBusy(true)

    try {
      const answer = await getReadOnlyCopilotReply(
        question,
        { signal: controller.signal }
      )

      if (!controller.signal.aborted) {
        setHistory(current => [
          ...current,
          {
            id: ++nextId.current,
            role: 'assistant',
            text: answer,
          },
        ])
      }
    } catch {
      if (!controller.signal.aborted) {
        setHistory(current => [
          ...current,
          {
            id: ++nextId.current,
            role: 'assistant',
            text: 'The read-only query could not be completed.',
          },
        ])
      }
    } finally {
      if (!controller.signal.aborted) {
        setBusy(false)
      }

      if (activeRequest.current === controller) {
        activeRequest.current = null
      }
    }
  }

  return (
    <section className="dual-card" aria-labelledby="copilot-title">
      <div className="dual-card-header">
        <h2 id="copilot-title">Evidence Chat Copilot</h2>
        <span className="dual-pill">Read-only</span>
      </div>

      <p className="dual-description">
        Local command helper. No LLM or autonomous mutation.
        Try help, telemetry &lt;reel ID&gt; or timeline &lt;reel ID&gt;.
      </p>

      <div
        className="copilot-history"
        role="log"
        aria-label="Evidence conversation"
        aria-live="polite"
      >
        {history.map(message => (
          <div
            key={message.id}
            className={`copilot-message copilot-${message.role}`}
          >
            <strong>
              {message.role === 'user' ? 'You' : 'Evidence helper'}
            </strong>
            <p>{message.text}</p>
          </div>
        ))}
      </div>

      <p
        role="status"
        aria-label="Query status"
        className="copilot-status"
      >
        {busy
          ? 'Retrieving evidence...'
          : 'Ready for read-only requests.'}
      </p>

      <form onSubmit={handleSubmit} className="copilot-form">
        <label htmlFor="copilot-question">
          Ask about evidence
        </label>
        <textarea
          id="copilot-question"
          aria-label="Ask evidence copilot"
          value={input}
          onChange={event => setInput(event.target.value)}
          maxLength={1000}
          rows={2}
          placeholder="telemetry 66f000000000000000000001"
          disabled={busy}
        />
        <button type="submit" disabled={busy || !input.trim()}>
          {busy ? 'Querying...' : 'Send question'}
        </button>
      </form>
    </section>
  )
}
