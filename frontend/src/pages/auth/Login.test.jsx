import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import Login from './Login.jsx'

jest.mock('../../auth/useAuth.js', () => ({ useAuth: jest.fn() }))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/app" element={<h1>Accueil après connexion</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useAuth.mockReturnValue({ user: null, loading: false, login: jest.fn() })
})

test('logs in and navigates after valid credentials are accepted', async () => {
  const mockLogin = jest.fn().mockResolvedValue({ role: 'UTILISATEUR' })
  useAuth.mockReturnValue({ user: null, loading: false, login: mockLogin })
  renderLogin()

  fireEvent.change(screen.getByLabelText('Adresse email'), { target: { value: 'client@example.com' } })
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

  expect(await screen.findByRole('heading', { name: 'Accueil après connexion' })).toBeInTheDocument()
  expect(mockLogin).toHaveBeenCalledWith({ email: 'client@example.com', motDePasse: 'password123' })
})

test('shows a clear error when credentials are rejected', async () => {
  const mockLogin = jest.fn().mockRejectedValue({ response: { status: 401 } })
  useAuth.mockReturnValue({ user: null, loading: false, login: mockLogin })
  renderLogin()

  fireEvent.change(screen.getByLabelText('Adresse email'), { target: { value: 'client@example.com' } })
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'wrongpass' } })
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect.')
})

test('rejects an invalid email before calling the login action', () => {
  const mockLogin = jest.fn()
  useAuth.mockReturnValue({ user: null, loading: false, login: mockLogin })
  renderLogin()

  fireEvent.change(screen.getByLabelText('Adresse email'), { target: { value: 'not-an-email' } })
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'password123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Saisis une adresse email valide')
  expect(mockLogin).not.toHaveBeenCalled()
})
