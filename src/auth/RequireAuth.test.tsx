import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RequireAuth } from './RequireAuth'

let authState = {
  loading: false,
  user: null as null | { email?: string },
}

vi.mock('./auth-context', () => ({
  useAuth: () => authState,
}))

describe('RequireAuth', () => {
  beforeEach(() => {
    authState = { loading: false, user: null }
  })

  it('redirects signed-out users to /auth', () => {
    render(
      <MemoryRouter initialEntries={['/app/plan']}>
        <Routes>
          <Route path="/auth" element={<div>auth page</div>} />
          <Route
            path="/app/plan"
            element={
              <RequireAuth>
                <div>protected</div>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('auth page')).toBeInTheDocument()
  })

  it('renders protected content when the user is signed in', () => {
    authState = { loading: false, user: { email: 'gardener@example.com' } }

    render(
      <MemoryRouter initialEntries={['/app/plan']}>
        <Routes>
          <Route
            path="/app/plan"
            element={
              <RequireAuth>
                <div>protected</div>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByText('protected')).toBeInTheDocument()
  })
})
