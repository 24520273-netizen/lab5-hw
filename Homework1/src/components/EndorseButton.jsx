import { useState } from 'react'
import { endorseReel } from '../services/reelsApi.js'

export default function EndorseButton({ reel, onEndorsed }) {
  const [pending, setPending] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [message, setMessage] = useState('')

  async function handleEndorse() {
    if (pending || completed) return

    setPending(true)
    setMessage('')

    try {
      const updatedReel = await endorseReel(reel._id)

      onEndorsed?.(updatedReel)
      setCompleted(true)
      setMessage('Endorsement recorded.')
    } catch (error) {
      if (error.status === 409) {
        setCompleted(true)
        setMessage('Already endorsed this reel.')
      } else {
        setMessage('Unable to record endorsement.')
      }
    } finally {
      setPending(false)
    }
  }

  const count = reel.endorsements ?? 0

  return (
    <div className="endorsement-panel">
      <p className="endorsement-count">
        {count} endorsement{count === 1 ? '' : 's'}
      </p>

      <button
        type="button"
        className="endorsement-button"
        aria-label={`Endorse reel: ${reel.title}`}
        onClick={handleEndorse}
        disabled={pending || completed}
      >
        {pending ? 'Submitting...' : completed ? 'Recorded' : 'Endorse'}
      </button>

      {message && (
        <p className="endorsement-message" role="status">
          {message}
        </p>
      )}
    </div>
  )
}
