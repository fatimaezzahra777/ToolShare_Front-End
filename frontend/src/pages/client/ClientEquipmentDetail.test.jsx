import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useEquipment } from '../../hooks/useEquipment.js'
import { useCreateReservation } from '../../hooks/useReservations.js'
import ClientEquipmentDetail from './ClientEquipmentDetail.jsx'

const mockMutateReservation = jest.fn()

jest.mock('../../hooks/useEquipment.js', () => ({ useEquipment: jest.fn() }))
jest.mock('../../hooks/useReservations.js', () => ({
  useCreateReservation: jest.fn(),
}))

beforeEach(() => {
  useEquipment.mockReturnValue({
    data: { items: [{
      _id: 'equipment-1', nom: 'Perceuse', reference: 'PR-1', disponible: true,
      magasin: { _id: 'store-1', nom: 'Dépôt Rabat' },
    }] },
    isLoading: false,
    isError: false,
  })
  useCreateReservation.mockReturnValue({
    mutate: mockMutateReservation,
    isPending: false,
    isSuccess: false,
    error: null,
  })
})

test('submits a reservation with the equipment, store, ISO start date and duration', () => {
  render(
    <MemoryRouter initialEntries={['/client/equipment/equipment-1']}>
      <Routes>
        <Route path="/client/equipment/:id" element={<ClientEquipmentDetail />} />
      </Routes>
    </MemoryRouter>,
  )

  fireEvent.change(screen.getByLabelText('Date et heure de début'), {
    target: { value: '2099-12-03T10:00' },
  })
  fireEvent.change(screen.getByLabelText('Durée (heures)'), { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button', { name: 'Confirmer la réservation' }))

  expect(mockMutateReservation).toHaveBeenCalledWith({
    magasin: 'store-1',
    materiel: 'equipment-1',
    dateDebut: new Date('2099-12-03T10:00').toISOString(),
    dureeHeures: 2,
  }, expect.objectContaining({ onSuccess: expect.any(Function) }))
})

test('shows the conflict message returned by the reservation API', () => {
  useCreateReservation.mockReturnValue({
    mutate: mockMutateReservation,
    isPending: false,
    isSuccess: false,
    error: { response: { status: 409, data: { message: 'Ce matériel est déjà réservé sur ce créneau' } } },
  })

  render(
    <MemoryRouter initialEntries={['/client/equipment/equipment-1']}>
      <Routes>
        <Route path="/client/equipment/:id" element={<ClientEquipmentDetail />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('Ce matériel est déjà réservé sur ce créneau')
})

test('shows the success confirmation after a reservation is accepted', () => {
  useCreateReservation.mockReturnValue({
    mutate: mockMutateReservation,
    isPending: false,
    isSuccess: true,
    error: null,
  })

  render(
    <MemoryRouter initialEntries={['/client/equipment/equipment-1']}>
      <Routes>
        <Route path="/client/equipment/:id" element={<ClientEquipmentDetail />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(screen.getByRole('status')).toHaveTextContent('Réservation créée avec succès.')
})
