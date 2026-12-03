import { fireEvent, render, screen } from '@testing-library/react'
import { useCancelReservation, useMyReservations } from '../../hooks/useReservations.js'
import ClientReservations from './ClientReservations.jsx'

const mockCancelReservation = jest.fn()

jest.mock('../../hooks/useReservations.js', () => ({
  useCancelReservation: jest.fn(),
  useMyReservations: jest.fn(),
}))

beforeEach(() => {
  useMyReservations.mockReturnValue({
    data: { items: [
      {
        _id: 'reservation-1', statut: 'CONFIRMEE', dateDebut: '2099-12-03T10:00:00.000Z',
        dateFin: '2099-12-03T12:00:00.000Z', materiel: { nom: 'Perceuse', reference: 'PR-01' },
        magasin: { nom: 'Dépôt Rabat' },
      },
      {
        _id: 'reservation-2', statut: 'TERMINEE', dateDebut: '2026-11-20T10:00:00.000Z',
        dateFin: '2026-11-20T12:00:00.000Z', materiel: { nom: 'Marteau', reference: 'MA-02' },
        magasin: { nom: 'Dépôt Casa' },
      },
    ] },
    isLoading: false,
    isError: false,
  })
  useCancelReservation.mockReturnValue({ mutate: mockCancelReservation, isPending: false })
  jest.spyOn(window, 'confirm').mockReturnValue(true)
})

afterEach(() => window.confirm.mockRestore())

test('filters reservation history by status and equipment or store search', () => {
  render(<ClientReservations />)

  fireEvent.change(screen.getByRole('combobox', { name: 'Filtrer par statut' }), {
    target: { value: 'TERMINEE' },
  })
  fireEvent.change(screen.getByRole('textbox', { name: 'Recherche de réservation' }), {
    target: { value: 'casa marteau' },
  })

  expect(screen.getByText('Marteau')).toBeInTheDocument()
  expect(screen.queryByText('Perceuse')).not.toBeInTheDocument()
})

test('lets the client cancel a confirmed future reservation', () => {
  render(<ClientReservations />)

  fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
  expect(window.confirm).toHaveBeenCalled()
  expect(mockCancelReservation).toHaveBeenCalledWith('reservation-1', expect.any(Object))
})
