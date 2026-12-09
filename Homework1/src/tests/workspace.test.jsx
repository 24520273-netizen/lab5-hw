// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

afterEach(cleanup)

describe('Frontend workspace', () => {
  it('renders a React component', () => {
    render(<button>Test button</button>)

    expect(
      screen.getByRole('button', { name: 'Test button' })
    ).toBeInTheDocument()
  })
})
