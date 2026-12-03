import { fireEvent, render, screen } from '@testing-library/react'
import { useRecordHandover, useRecordReturn, useReservations } from '../../hooks/useReservations.js'
import ManagerReservations from './ManagerReservations.jsx'

const mockRecordHandover = jest.fn()
const mockRecordReturn = jest.fn()

jest.mock('../../hooks/useReservations.js', () => ({
  useRecordHandover: jest.fn(),
  useRecordReturn: jest.fn(),
  useReservations: jest.fn(),
}))

beforeEach(() => {
  useReservations.mockReturnValue({
    data: { items: [
      {
        _id: 'reservation-confirmed', statut: 'CONFIRMEE', dateDebut: '2026-12-03T10:00:00.000Z',
        dateFin: '2026-12-03T12:00:00.000Z', materiel: { nom: 'Perceuse', reference: 'PR-01' },
        utilisateur: { nom: 'Client A' },
      },
      {
        _id: 'reservation-in-progress', statut: 'EN_COURS', dateDebut: '2026-12-02T10:00:00.000Z',
        dateFin: '2026-12-02T12:00:00.000Z', materiel: { nom: 'Marteau', reference: 'MA-02' },
        utilisateur: { nom: 'Client B' },
      },
    ] },
    isLoading: false,
    isError: false,
  })
  useRecordHandover.mockReturnValue({ mutate: mockRecordHandover, isPending: false, error: null })
  useRecordReturn.mockReturnValue({ mutate: mockRecordReturn, isPending: false, error: null })
})

test('records handover for a confirmed reservation', () => {
  render(<ManagerReservations />)

  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la remise' }))
  expect(mockRecordHandover).toHaveBeenCalledWith('reservation-confirmed')
})

test('records the selected condition when equipment is returned', () => {
  render(<ManagerReservations />)

  fireEvent.change(screen.getByRole('combobox', { name: 'État du retour de Marteau' }), {
    target: { value: 'ENDOMMAGE' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le retour' }))

  expect(mockRecordReturn).toHaveBeenCalledWith({
    id: 'reservation-in-progress',
    etatConstate: 'ENDOMMAGE',
  })
})
