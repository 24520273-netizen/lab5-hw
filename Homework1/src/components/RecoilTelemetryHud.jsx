import { useMemo } from 'react'
import { calcZoneDelta, getFpsStatus } from '../utils/telemetry.js'

function formatValue(value, decimals, suffix = '') {
  if (!Number.isFinite(value)) return 'N/A'
  return `${value.toFixed(decimals)}${suffix}`
}

export default function RecoilTelemetryHud({ telemetry, zone }) {
  const fps = telemetry?.fps
  const verticalRecoilDeg = telemetry?.verticalRecoilDeg
  const syncOffsetMs = telemetry?.syncOffsetMs

  const status = getFpsStatus(fps)

  const zoneDelta = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  )

  const deltaText = zoneDelta === null
    ? 'N/A'
    : `${zoneDelta >= 0 ? '+' : ''}${zoneDelta.toFixed(2)}°`

  return (
    <aside className="telemetry-hud" aria-label="Recoil telemetry">
      <p className="telemetry-title">RECOIL TELEMETRY</p>

      <strong
        className={`fps-status fps-status--${status.toLowerCase()}`}
      >
        {status}
      </strong>

      <dl className="telemetry-grid">
        <div>
          <dt>FPS</dt>
          <dd>{formatValue(fps, 2)}</dd>
        </div>

        <div>
          <dt>Vertical recoil</dt>
          <dd>{formatValue(verticalRecoilDeg, 1, '°')}</dd>
        </div>

        <div>
          <dt>Sync offset</dt>
          <dd>{formatValue(syncOffsetMs, 1, ' ms')}</dd>
        </div>

        <div>
          <dt>Zone delta ({zone || 'N/A'})</dt>
          <dd>{deltaText}</dd>
        </div>
      </dl>

      <p className="telemetry-disclaimer">
        Zone delta uses synthetic reference baselines.
      </p>
    </aside>
  )
}
