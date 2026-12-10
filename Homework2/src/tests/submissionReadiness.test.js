import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'

function readProjectFile(name) {
  return readFileSync(resolve(process.cwd(), name), 'utf8')
}

describe('Final submission readiness', () => {
  it('includes all required documentation', () => {
    const required = [
      'README.md',
      'TEST_EVIDENCE.md',
      'PERFORMANCE_RESULTS.md',
      'AI_FAILURE_AUDIT.md',
      'CODE_CONTRACT.md',
      'TASK_DECOMPOSITION.md',
      'public/llms.txt',
      'public/robots.txt',
      'docs/CONSENT_POLICY.md',
      'docs/SECURITY_BOUNDARIES.md',
      'docs/STEP11_VERIFICATION.md',
    ]

    for (const file of required) {
      expect(existsSync(resolve(process.cwd(), file))).toBe(true)
    }
  })

  it('documents startup commands and system limitations', () => {
    const readme = readProjectFile('README.md')

    expect(readme).toContain('npm.cmd run server')
    expect(readme).toContain('npm.cmd run dev')
    expect(readme).toContain('queryEvidenceTelemetry')
    expect(readme).toContain('compareBanTimeline')
    expect(readme).toContain('draftCommunityAppeal')
    expect(readme.toLowerCase()).toContain('synthetic')
    expect(readme.toLowerCase()).toContain('consent')
  })

  it('documents test evidence and verification commands', () => {
    const evidence = readProjectFile('TEST_EVIDENCE.md')

    expect(evidence).toContain('Vitest')
    expect(evidence).toContain('ESLint')
    expect(evidence).toContain('Vite')
    expect(evidence).toContain('WebMCP')
    expect(evidence).toContain('Chrome')
  })

  it('records performance measurement methodology', () => {
    const report = readProjectFile('PERFORMANCE_RESULTS.md')

    expect(report).toContain('Lighthouse')
    expect(report).toContain('Accessibility')
    expect(report).toContain('Performance')
    expect(report).toContain('measured')
  })

  it('keeps an auditable AI failure history', () => {
    const audit = readProjectFile('AI_FAILURE_AUDIT.md')

    expect(audit).toContain('Failure')
    expect(audit).toContain('Correction')
    expect(audit).toContain('Verification')
    expect(audit).toContain('RED')
    expect(audit).toContain('GREEN')
  })
})
