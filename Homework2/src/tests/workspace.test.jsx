import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../App.jsx'

afterEach(cleanup)

describe('Homework 2 application shell', () => {
  it('renders the required project title', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Agentic WebMCP Evidence & Chat Copilot',
      })
    ).toBeInTheDocument()
  })

  it('shows a fallback when WebMCP is unavailable', () => {
    render(<App />)

    expect(within(screen.getByRole('region', { name: 'Browser compatibility' })).getByRole('status'))
      .toHaveTextContent('Human interface remains available.')
  })
})
