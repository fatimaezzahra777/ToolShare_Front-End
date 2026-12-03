export const idOf = (item) => item?._id ?? item?.id
export const storeIdOf = (equipment) => idOf(equipment?.magasin) ?? equipment?.magasin
export const isAvailable = (equipment) => equipment?.disponible !== false

export const normalizeSearchText = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('fr')
  .replace(/\s+/g, ' ')
  .trim()

export const matchesSearch = (content, query) => {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return true
  const normalizedContent = normalizeSearchText(content)
  return normalizedQuery.split(' ').every((word) => normalizedContent.includes(word))
}
