import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../App.jsx'

describe('Homework 3 workspace', () => {
  it('renders the application heading', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: 'Homework 3 - Real-Time Chat',
      })
    ).toBeInTheDocument()
  })
})
