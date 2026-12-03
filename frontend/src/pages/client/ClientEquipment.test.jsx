import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useEquipment } from '../../hooks/useEquipment.js'
import { useStores } from '../../hooks/useStores.js'
import ClientEquipment from './ClientEquipment.jsx'

jest.mock('../../hooks/useEquipment.js', () => ({ useEquipment: jest.fn() }))
jest.mock('../../hooks/useStores.js', () => ({ useStores: jest.fn() }))

const equipmentRows = [
  {
    _id: 'equipment-1', nom: 'Équipement électrique', reference: 'EQ-01',
    description: '', magasin: { _id: 'store-1', nom: 'Dépôt Rabat' }, disponible: true,
  },
  {
    _id: 'equipment-2', nom: 'Perceuse', reference: 'PR-02',
    description: '', magasin: { _id: 'store-2', nom: 'Dépôt Casa' }, disponible: true,
  },
  {
    _id: 'equipment-3', nom: 'Marteau', reference: 'MA-03',
    description: '', magasin: { _id: 'store-1', nom: 'Dépôt Rabat' }, disponible: false,
  },
]

function renderCatalog() {
  return render(<MemoryRouter><ClientEquipment /></MemoryRouter>)
}

beforeEach(() => {
  useEquipment.mockReturnValue({
    data: { items: equipmentRows, total: equipmentRows.length },
    isLoading: false,
    isError: false,
  })
  useStores.mockReturnValue({
    data: [
      { _id: 'store-1', nom: 'Dépôt Rabat' },
      { _id: 'store-2', nom: 'Dépôt Casa' },
    ],
    isLoading: false,
    isError: false,
  })
})

test('searches by accented name and reference without matching case', () => {
  renderCatalog()

  fireEvent.change(screen.getByRole('textbox', { name: 'Recherche' }), {
    target: { value: 'EQUIPEMENT électrique' },
  })
  expect(screen.getByRole('heading', { name: 'Équipement électrique' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Perceuse' })).not.toBeInTheDocument()

  fireEvent.change(screen.getByRole('textbox', { name: 'Recherche' }), {
    target: { value: 'pr-02' },
  })
  expect(screen.getByRole('heading', { name: 'Perceuse' })).toBeInTheDocument()
})

test('combines store and availability filters', () => {
  renderCatalog()

  fireEvent.change(screen.getByRole('combobox', { name: 'Magasin' }), {
    target: { value: 'store-1' },
  })
  fireEvent.click(screen.getByRole('checkbox', { name: 'Disponibles uniquement' }))

  expect(screen.getByRole('heading', { name: 'Équipement électrique' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Marteau' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Perceuse' })).not.toBeInTheDocument()
})

test('paginates the filtered catalog', () => {
  const manyItems = Array.from({ length: 10 }, (_, index) => ({
    ...equipmentRows[0],
    _id: `item-${index + 1}`,
    nom: `Matériel ${index + 1}`,
  }))
  useEquipment.mockReturnValue({ data: { items: manyItems, total: manyItems.length }, isLoading: false, isError: false })
  renderCatalog()

  expect(screen.getByRole('heading', { name: 'Matériel 1' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Matériel 10' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Suivant' }))
  expect(screen.getByRole('heading', { name: 'Matériel 10' })).toBeInTheDocument()
})

test('renders loading and API error states', () => {
  useEquipment.mockReturnValue({ data: undefined, isLoading: true, isError: false })
  const { rerender } = renderCatalog()
  expect(screen.getByText('Chargement...')).toBeInTheDocument()

  useEquipment.mockReturnValue({ data: undefined, isLoading: false, isError: true })
  rerender(<MemoryRouter><ClientEquipment /></MemoryRouter>)
  expect(screen.getByRole('alert')).toHaveTextContent('Impossible de charger le catalogue.')
})
