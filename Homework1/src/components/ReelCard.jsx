import { useCallback, useEffect, useRef, useState } from 'react'
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx'
import EndorseButton from './EndorseButton.jsx'

export default function ReelCard({ reel, onEndorsed }) {
  const videoRef = useRef(null)
  const shouldPlayRef = useRef(false)
  const manualPauseRef = useRef(false)
  const requestRef = useRef(0)

  const [isPlaying, setIsPlaying] = useState(false)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)

  const playVideo = useCallback(() => {
    const video = videoRef.current
    if (!video) return

    shouldPlayRef.current = true
    const requestId = ++requestRef.current
    setAutoplayBlocked(false)

    video.play()
      .then(() => {
        if (!shouldPlayRef.current) {
          video.pause()
          return
        }

        if (requestId === requestRef.current) {
          setIsPlaying(true)
        }
      })
      .catch(() => {
        if (
          requestId === requestRef.current &&
          shouldPlayRef.current
        ) {
          setIsPlaying(false)
          setAutoplayBlocked(true)
        }
      })
  }, [])

  const pauseVideo = useCallback(() => {
    shouldPlayRef.current = false
    requestRef.current += 1
    videoRef.current?.pause()
    setIsPlaying(false)
  }, [])

  useEffect(() => {
    const video = videoRef.current

    if (!video || typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target !== video) continue

        const visible =
          entry.isIntersecting && entry.intersectionRatio >= 0.75

        if (visible) {
          if (!manualPauseRef.current) playVideo()
        } else {
          manualPauseRef.current = false
          pauseVideo()
        }
      }
    }, { threshold: 0.75 })

    observer.observe(video)

    return () => {
      shouldPlayRef.current = false
      requestRef.current += 1
      video.pause()
      observer.disconnect()
    }
  }, [reel.videoUrl, playVideo, pauseVideo])

  function togglePlayback() {
    if (isPlaying) {
      manualPauseRef.current = true
      pauseVideo()
    } else {
      manualPauseRef.current = false
      playVideo()
    }
  }

  return (
    <article className="reel-card">
      {Number.isFinite(reel.fps) &&
        Number.isFinite(reel.verticalRecoilDeg) &&
        Number.isFinite(reel.syncOffsetMs) && (
          <RecoilTelemetryHud
            telemetry={{
              fps: reel.fps,
              verticalRecoilDeg: reel.verticalRecoilDeg,
              syncOffsetMs: reel.syncOffsetMs,
            }}
            zone={reel.zone ?? 'GLOBAL'}
          />
        )}
      <div className="reel-media">
        {reel.videoUrl ? (
          <video
            ref={videoRef}
            src={reel.videoUrl}
            aria-label={`Video: ${reel.title}`}
            muted
            playsInline
            loop
            preload="metadata"
          />
        ) : (
          <div className="reel-placeholder">
            Video source pending
          </div>
        )}
      </div>

      <div className="reel-overlay">
        <p className="reel-label">
          {reel.player} / {reel.tournamentStage}
        </p>

        <h3>{reel.title}</h3>

        <p className="reel-caption">
          Telemetry metadata pending verification
        </p>

        {reel.videoUrl && (
          <button
            type="button"
            className="playback-button"
            aria-label={`${isPlaying ? 'Pause' : 'Play'} video: ${reel.title}`}
            aria-pressed={isPlaying}
            onClick={togglePlayback}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        )}

        {reel._id && (
          <EndorseButton reel={reel} onEndorsed={onEndorsed} />
        )}

        {autoplayBlocked && (
          <p role="status" className="playback-message">
            Autoplay blocked. Use Play to start.
          </p>
        )}
      </div>
    </article>
  )
}


