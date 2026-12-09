import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

describe('CSS marquee contract', () => {
  const css = readFileSync(
    new URL('../styles/Reels.css', import.meta.url),
    'utf8'
  )

  it('uses the required native CSS animation', () => {
    expect(css).toMatch(/@keyframes\s+marquee/)
    expect(css).toMatch(/translate3d\(0,\s*0,\s*0\)/)
    expect(css).toMatch(/translate3d\(-50%,\s*0,\s*0\)/)
  })

  it('disables marquee animation for reduced motion', () => {
    expect(css).toMatch(
      /\.marquee-track\s*\{[^}]*animation:\s*none/
    )
  })
})
