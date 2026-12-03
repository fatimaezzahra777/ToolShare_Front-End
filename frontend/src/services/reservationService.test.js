jest.mock('../api/client.js', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}))

import api from '../api/client.js'
import { cancelReservation, createReservation, recordHandover, recordReturn } from './reservationService.js'

beforeEach(() => jest.clearAllMocks())

test('creates a reservation through the mocked Axios client', async () => {
  const response = { reservation: { _id: 'reservation-1' } }
  api.post.mockResolvedValue({ data: response })

  await expect(createReservation({ materiel: 'equipment-1' })).resolves.toEqual(response)
  expect(api.post).toHaveBeenCalledWith('/reservations', { materiel: 'equipment-1' })
})

test('cancels a reservation through the mocked Axios client', async () => {
  api.patch.mockResolvedValue({ data: { reservation: { _id: 'reservation-1', statut: 'ANNULEE' } } })

  await cancelReservation('reservation-1')
  expect(api.patch).toHaveBeenCalledWith('/reservations/reservation-1/annuler')
})

test('records handover and return with the expected API payload', async () => {
  api.patch.mockResolvedValue({ data: {} })

  await recordHandover('reservation-2')
  await recordReturn({ id: 'reservation-2', etatConstate: 'ENDOMMAGE' })

  expect(api.patch).toHaveBeenNthCalledWith(1, '/reservations/reservation-2/remise')
  expect(api.patch).toHaveBeenNthCalledWith(2, '/reservations/reservation-2/retour', { etatConstate: 'ENDOMMAGE' })
})
