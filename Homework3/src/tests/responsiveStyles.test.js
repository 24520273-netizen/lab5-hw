import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

const css = readFileSync(
  resolve(process.cwd(), 'src/styles/ChatWorkspace.css'),
  'utf8'
)

describe('Step 8 - Responsive and Accessibility', () => {
  it('defines a named inline-size container', () => {
    expect(css).toMatch(
      /\.chat-app\s*\{[^}]*container-type:\s*inline-size\s*;/s
    )

    expect(css).toMatch(
      /\.chat-app\s*\{[^}]*container-name:\s*chat-workspace\s*;/s
    )
  })

  it('uses a container query at 600px', () => {
    expect(css).toMatch(
      /@container\s+chat-workspace\s*\(max-width:\s*600px\)/
    )
  })

  it('uses a single-column layout inside the container query', () => {
    expect(css).toMatch(
      /@container\s+chat-workspace\s*\(max-width:\s*600px\)\s*\{[\s\S]*?\.chat-layout\s*\{[^}]*grid-template-columns:\s*(?:1fr|minmax\(0,\s*1fr\))\s*;/
    )
  })

  it('provides minimum 44px touch targets', () => {
    for (const selector of [
      '.room-button',
      '.auth-button',
      '.chat-composer button',
    ]) {
      const escaped = selector.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      )

      const pattern = new RegExp(
        `${escaped}\\s*\\{[^}]*min-height:\\s*(?:44|4[5-9]|[5-9][0-9])px\\s*;`
      )

      expect(css).toMatch(pattern)
    }
  })
})
