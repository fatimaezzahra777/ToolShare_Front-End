import { idOf, isAvailable, matchesSearch, normalizeSearchText, storeIdOf } from './helpers.js'

describe('helpers', () => {
  test('reads MongoDB and plain JavaScript identifiers', () => {
    expect(idOf({ _id: 'mongo-id', id: 'plain-id' })).toBe('mongo-id')
    expect(idOf({ id: 'plain-id' })).toBe('plain-id')
    expect(idOf(null)).toBeUndefined()
  })

  test('reads a store id from populated or scalar equipment data', () => {
    expect(storeIdOf({ magasin: { _id: 'store-1', nom: 'Rabat' } })).toBe('store-1')
    expect(storeIdOf({ magasin: 'store-2' })).toBe('store-2')
  })

  test('treats equipment as available unless the API explicitly marks it unavailable', () => {
    expect(isAvailable({ disponible: true })).toBe(true)
    expect(isAvailable({})).toBe(true)
    expect(isAvailable({ disponible: false })).toBe(false)
  })

  test('normalizes accents, case and repeated spaces in search text', () => {
    expect(normalizeSearchText('  Équipement   ÉLECTRIQUE ')).toBe('equipement electrique')
    expect(matchesSearch('Équipement électrique — Magasin Rabat', 'RABAT equipement')).toBe(true)
    expect(matchesSearch('Perceuse', 'marteau')).toBe(false)
    expect(matchesSearch('Perceuse', '')).toBe(true)
  })
})
