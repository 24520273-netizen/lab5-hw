// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { AppProvider } from '../context/AppProvider.jsx'
import { useAppDispatch } from '../context/useAppContext.js'
import EvidenceBrowser from '../components/EvidenceBrowser.jsx'

afterEach(cleanup)

const reels = [
  { _id: '1', title: 'Himass - Final', player: 'Himass', tournamentStage: 'Final' },
  { _id: '2', title: 'TanVuu - Final', player: 'TanVuu', tournamentStage: 'Final' },
  { _id: '3', title: 'Himass - Semi-final', player: 'Himass', tournamentStage: 'Semi-final' },
  { _id: '4', title: 'TanVuu - Group', player: 'TanVuu', tournamentStage: 'Group' },
]

function TestControls() {
  const dispatch = useAppDispatch()

  return (
    <>
      <button onClick={() => dispatch({ type: 'SET_REELS', payload: reels })}>
        Load fixtures
      </button>
      <button onClick={() => dispatch({
        type: 'SET_REELS',
        payload: [
          { _id: '5', title: 'Himass - Updated', player: 'Himass', tournamentStage: 'Final' },
        ],
      })}>
        Replace fixtures
      </button>
    </>
  )
}

function renderBrowser(loadData = true) {
  render(
    <AppProvider>
      <TestControls />
      <EvidenceBrowser />
    </AppProvider>
  )

  if (loadData) {
    fireEvent.click(screen.getByRole('button', { name: 'Load fixtures' }))
  }
}

describe('EvidenceBrowser', () => {
  it('shows an empty state when no reels are loaded', () => {
    renderBrowser(false)
    expect(screen.getByText('No reels available yet.')).toBeInTheDocument()
  })

  it('displays all reels by default', () => {
    renderBrowser()
    expect(screen.getAllByRole('article')).toHaveLength(4)
  })

  it('filters by player', () => {
    renderBrowser()

    fireEvent.change(screen.getByRole('combobox', { name: 'Player' }), {
      target: { value: 'Himass' },
    })

    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByText('TanVuu - Final')).not.toBeInTheDocument()
  })

  it('filters by tournament stage', () => {
    renderBrowser()

    fireEvent.change(screen.getByRole('combobox', { name: 'Tournament stage' }), {
      target: { value: 'Final' },
    })

    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  it('combines both filters', () => {
    renderBrowser()

    fireEvent.change(screen.getByRole('combobox', { name: 'Player' }), {
      target: { value: 'TanVuu' },
    })

    fireEvent.change(screen.getByRole('combobox', { name: 'Tournament stage' }), {
      target: { value: 'Final' },
    })

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('TanVuu - Final')).toBeInTheDocument()
  })

  it('shows an empty result when filters do not match', () => {
    renderBrowser()

    fireEvent.change(screen.getByRole('combobox', { name: 'Player' }), {
      target: { value: 'Himass' },
    })

    fireEvent.change(screen.getByRole('combobox', { name: 'Tournament stage' }), {
      target: { value: 'Group' },
    })

    expect(screen.getByText('No reels match the selected filters.')).toBeInTheDocument()
  })

  it('recalculates filtered results after reels change', () => {
    renderBrowser()

    fireEvent.change(screen.getByRole('combobox', { name: 'Player' }), {
      target: { value: 'Himass' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Replace fixtures' }))

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByText('Himass - Updated')).toBeInTheDocument()
  })
})

