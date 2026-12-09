// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import RecoilTelemetryHud from '../components/RecoilTelemetryHud.jsx'
import ReelCard from '../components/ReelCard.jsx'
import { calcZoneDelta, getFpsStatus } from '../utils/telemetry.js'

afterEach(cleanup)

describe('FPS classification', () => {
  it.each([
    [60, 'NOMINAL'],
    [59.4, 'NOMINAL'],
    [59.39, 'MARGINAL'],
    [55, 'MARGINAL'],
    [54.99, 'DESYNC'],
    [40, 'DESYNC'],
  ])('classifies %s FPS as %s', (fps, expected) => {
    expect(getFpsStatus(fps)).toBe(expected)
  })

  it('rejects invalid FPS values', () => {
    expect(getFpsStatus(null)).toBe('UNAVAILABLE')
    expect(getFpsStatus(-1)).toBe('UNAVAILABLE')
    expect(getFpsStatus(NaN)).toBe('UNAVAILABLE')
  })
})

describe('Regional variance', () => {
  it('calculates delta using synthetic zone baselines', () => {
    expect(calcZoneDelta(14.2, 'GLOBAL')).toBeCloseTo(0)
    expect(calcZoneDelta(14.2, 'SEA')).toBeCloseTo(0.2)
    expect(calcZoneDelta(14.2, 'EU')).toBeCloseTo(-0.2)
  })

  it('returns null for unknown zones or invalid values', () => {
    expect(calcZoneDelta(14.2, 'UNKNOWN')).toBeNull()
    expect(calcZoneDelta(null, 'SEA')).toBeNull()
  })
})

describe('RecoilTelemetryHud', () => {
  const telemetry = {
    fps: 60,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
  }

  it('displays telemetry and FPS status', () => {
    render(<RecoilTelemetryHud telemetry={telemetry} zone="SEA" />)

    expect(screen.getByText('60.00')).toBeInTheDocument()
    expect(screen.getByText('14.2°')).toBeInTheDocument()
    expect(screen.getByText('0.0 ms')).toBeInTheDocument()
    expect(screen.getByText('NOMINAL')).toBeInTheDocument()
    expect(screen.getByText('+0.20°')).toBeInTheDocument()
  })

  it('handles missing telemetry', () => {
    render(<RecoilTelemetryHud telemetry={{}} zone="SEA" />)

    expect(screen.getByText('UNAVAILABLE')).toBeInTheDocument()
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0)
  })

  it('integrates with ReelCard when telemetry is provided', () => {
    render(
      <ReelCard reel={{
        _id: 'test-1',
        title: 'Telemetry Test',
        player: 'Himass',
        tournamentStage: 'Final',
        videoUrl: '',
        ...telemetry,
        zone: 'SEA',
      }} />
    )

    expect(screen.getByRole('complementary', {
      name: 'Recoil telemetry',
    })).toBeInTheDocument()
  })
})
