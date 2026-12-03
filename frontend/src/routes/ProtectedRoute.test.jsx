import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import ProtectedRoute from './ProtectedRoute.jsx'

jest.mock('../auth/useAuth.js', () => ({ useAuth: jest.fn() }))

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/admin" element={<h1>Espace Admin</h1>} />
        </Route>
        <Route path="/login" element={<h1>Connexion</h1>} />
        <Route path="/forbidden" element={<h1>Accès interdit</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

test('redirects an unauthenticated visitor to login', () => {
  useAuth.mockReturnValue({ user: null, loading: false })
  renderProtectedRoute()

  expect(screen.getByRole('heading', { name: 'Connexion' })).toBeInTheDocument()
})

test('redirects an authenticated user with the wrong role', () => {
  useAuth.mockReturnValue({ user: { role: 'UTILISATEUR' }, loading: false })
  renderProtectedRoute()

  expect(screen.getByRole('heading', { name: 'Accès interdit' })).toBeInTheDocument()
})

test('renders the protected page for an allowed role', () => {
  useAuth.mockReturnValue({ user: { role: 'ADMIN' }, loading: false })
  renderProtectedRoute()

  expect(screen.getByRole('heading', { name: 'Espace Admin' })).toBeInTheDocument()
})
