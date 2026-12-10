import { describe, expect, it } from 'vitest'
import { formatMessageTime } from '../utils/messageTime.js'

describe('Step 8 - Message Time Formatting', () => {
  it('converts UTC to Vietnam time', () => {
    const result = formatMessageTime(
      '2026-12-10T13:04:58.406Z'
    )

    expect(result).toContain('10 Dec 2026')
    expect(result).toContain('20:04')
  })

  it('handles crossing midnight in Vietnam', () => {
    const result = formatMessageTime(
      '2026-12-09T18:30:00.000Z'
    )

    expect(result).toContain('10 Dec 2026')
    expect(result).toContain('01:30')
  })

  it('handles invalid timestamps safely', () => {
    expect(formatMessageTime('invalid-date'))
      .toBe('Unknown time')

    expect(formatMessageTime(null))
      .toBe('Unknown time')
  })
})
