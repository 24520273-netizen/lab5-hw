import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

describe('Agent discovery files', () => {
  it('documents all WebMCP tools and their limitations', () => {
    const file = readFileSync(
      resolve(process.cwd(), 'public', 'llms.txt'),
      'utf8'
    )

    expect(file).toContain('# Agentic')
    expect(file).toContain('queryEvidenceTelemetry')
    expect(file).toContain('compareBanTimeline')
    expect(file).toContain('draftCommunityAppeal')
    expect(file.toLowerCase()).toContain('synthetic')
    expect(file.toLowerCase()).toContain('consent')
  })

  it('provides an explicit robots policy', () => {
    const file = readFileSync(
      resolve(process.cwd(), 'public', 'robots.txt'),
      'utf8'
    )

    expect(file).toMatch(/User-agent:/i)
  })
})
