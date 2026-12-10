import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

function readDocument(name) {
  return readFileSync(resolve(process.cwd(), name), 'utf8')
}

describe('Homework 2 engineering contracts', () => {
  it('defines project engineering and safety rules', () => {
    const text = readDocument('project-rules.md')

    expect(text).toContain('Contract -> RED -> GREEN -> Refactor')
    expect(text).toContain('Fail closed')
    expect(text).toContain('No secrets in Git')
  })

  it('documents all 12 implementation steps', () => {
    const text = readDocument('TASK_DECOMPOSITION.md')
    const steps = text.match(/^\| (0[1-9]|1[0-2]) \|/gm) ?? []

    expect(steps).toHaveLength(12)
    expect(text).toContain('WebMCP registration')
    expect(text).toContain('Human consent')
  })

  it('specifies a two-column contract', () => {
    const text = readDocument('CODE_CONTRACT.md')

    expect(text).toContain(
      '| Requirement / Code Contract | Implementation / Verification |'
    )

    for (const name of [
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ]) {
      expect(text).toContain(name)
    }
  })

  it('records current WebMCP compatibility boundaries', () => {
    const text = readDocument('CODE_CONTRACT.md')

    expect(text).toContain('document.modelContext')
    expect(text).toContain('AbortController')
    expect(text).toContain('annotations.readOnlyHint')
    expect(text).toContain('requestUserInteraction')
    expect(text).toContain('Fail closed')
  })

  it('records only observed AI-guided development failures', () => {
    const text = readDocument('AI_FAILURE_AUDIT.md')

    expect(text).toContain('Wrong working directory')
    expect(text).toContain('Get-Content')
    expect(text).toContain('Root cause')
    expect(text).toContain('Correction')
  })
})
