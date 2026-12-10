import { afterEach, describe, expect, it } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../App.jsx'

afterEach(cleanup)

describe('Step 3 - Two-room chat workspace', () => {
  it('renders exactly two supported chat rooms', () => {
    render(<App />)

    const navigation = screen.getByRole('navigation', {
      name: 'Chat rooms',
    })

    const buttons = within(navigation).getAllByRole('button')

    expect(buttons).toHaveLength(2)

    expect(
      within(navigation).getByRole('button', {
        name: 'Community Appeal Hub',
      })
    ).toHaveAttribute('aria-pressed', 'true')

    expect(
      within(navigation).getByRole('button', {
        name: 'Hen Ho Nhung Khong Yeu',
      })
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches the active room through the UI', () => {
    render(<App />)

    const roomB = screen.getByRole('button', {
      name: 'Hen Ho Nhung Khong Yeu',
    })

    fireEvent.click(roomB)

    expect(roomB).toHaveAttribute('aria-pressed', 'true')

    expect(
      screen.getByRole('button', {
        name: 'Community Appeal Hub',
      })
    ).toHaveAttribute('aria-pressed', 'false')

    expect(
      screen.getByRole('heading', {
        name: 'Hen Ho Nhung Khong Yeu',
      })
    ).toBeInTheDocument()
  })

  it('shows the correct room topic', () => {
    render(<App />)

    expect(
      screen.getByText('#JusticeForHimassTanVuu')
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Hen Ho Nhung Khong Yeu',
      })
    )

    expect(
      screen.getByText('Khiem & Huong Giang')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('#JusticeForHimassTanVuu')
    ).not.toBeInTheDocument()
  })

  it('shows an accessible empty-message state', () => {
    render(<App />)

    const messageRegion = screen.getByRole('region', {
      name: 'Room messages',
    })

    expect(
      within(messageRegion).getByText(
        'No messages yet in this room.'
      )
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Hen Ho Nhung Khong Yeu',
      })
    )

    expect(
      within(messageRegion).getByText(
        'No messages yet in this room.'
      )
    ).toBeInTheDocument()
  })
  it('toggles the room drawer accessibly', () => {
  render(<App />)

  const toggle = screen.getByRole('button', {
    name: 'Toggle chat rooms',
  })

  const navigation = screen.getByRole('navigation', {
    name: 'Chat rooms',
  })

  expect(navigation).toHaveAttribute('id')
  expect(toggle).toHaveAttribute(
    'aria-controls',
    navigation.id
  )
  expect(toggle).toHaveAttribute('aria-expanded', 'false')

  fireEvent.click(toggle)

  expect(toggle).toHaveAttribute('aria-expanded', 'true')

  fireEvent.click(toggle)

  expect(toggle).toHaveAttribute('aria-expanded', 'false')
})
})
