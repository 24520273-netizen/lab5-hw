import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

function readProjectFile(name) {
  return readFileSync(resolve(process.cwd(), name), 'utf8')
}

describe('Step 2 documentation contracts', () => {
  it('includes all required project documents', () => {
    const files = [
      'project-rules.md',
      'TASK_DECOMPOSITION.md',
      'CODE_CONTRACT.md',
      'AI_FAILURE_AUDIT.md',
    ]

    for (const file of files) {
      expect(existsSync(resolve(process.cwd(), file))).toBe(true)
    }
  })

  it('documents the TDD workflow and development rules', () => {
    const rules = readProjectFile('project-rules.md')

    expect(rules).toContain('Contract')
    expect(rules).toContain('RED')
    expect(rules).toContain('GREEN')
    expect(rules).toContain('Refactor')
    expect(rules).toContain('PowerShell')
    expect(rules).toContain('npm.cmd')
  })

  it('defines all 12 development steps', () => {
    const tasks = readProjectFile('TASK_DECOMPOSITION.md')

    const stepRows = tasks.match(
      /^\|\s*(?:0[1-9]|1[0-2])\s*\|/gm
    ) ?? []

    expect(stepRows).toHaveLength(12)
    expect(tasks).toContain('Status')
    expect(tasks).toContain('Commit')
  })

  it('defines the real-time chat security contract', () => {
    const contract = readProjectFile('CODE_CONTRACT.md')

    const required = [
      'Community Appeal Hub',
      'Hen Ho Nhung Khong Yeu',
      'appReducer',
      'AppStateContext',
      'AppDispatchContext',
      'verifyFirebaseToken',
      'Message.watch',
      'useRealtimeRoom',
      'new-message',
      'Firebase',
      'Pusher',
      '600px',
      '20+',
      '95',
    ]

    for (const term of required) {
      expect(contract).toContain(term)
    }
  })

  it('preserves an auditable record of observed failures', () => {
    const audit = readProjectFile('AI_FAILURE_AUDIT.md')

    expect(audit).toContain('AIF-001')
    expect(audit).toContain('Observed Error')
    expect(audit).toContain('Root Cause')
    expect(audit).toContain('Correction')
    expect(audit).toContain('Verification')
  })
})
