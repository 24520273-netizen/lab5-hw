import { describe, expect, it } from 'vitest'
import { filterReels } from '../utils/filterReels.js'

const reels = [
  { _id: '1', player: 'Himass', tournamentStage: 'Final' },
  { _id: '2', player: 'TanVuu', tournamentStage: 'Final' },
  { _id: '3', player: 'Himass', tournamentStage: 'Semi-final' },
  { _id: '4', player: 'TanVuu', tournamentStage: 'Group' },
]

describe('filterReels', () => {
  it('returns all reels when filters are all', () => {
    expect(filterReels(reels, 'all', 'all')).toEqual(reels)
  })

  it('filters by player', () => {
    const result = filterReels(reels, 'Himass', 'all')
    expect(result.map(r => r._id)).toEqual(['1', '3'])
  })

  it('filters by tournament stage', () => {
    const result = filterReels(reels, 'all', 'Final')
    expect(result.map(r => r._id)).toEqual(['1', '2'])
  })

  it('combines player and stage filters', () => {
    const result = filterReels(reels, 'TanVuu', 'Final')
    expect(result.map(r => r._id)).toEqual(['2'])
  })

  it('returns empty array when nothing matches', () => {
    expect(filterReels(reels, 'Himass', 'Group')).toEqual([])
  })

  it('does not mutate the original reels', () => {
    const original = structuredClone(reels)

    filterReels(reels, 'Himass', 'Final')

    expect(reels).toEqual(original)
  })
})
