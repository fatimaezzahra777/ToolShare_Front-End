import api from '../api/client.js'

function getCollection(data, collectionKey) {
  if (Array.isArray(data)) return data
  if (collectionKey && Array.isArray(data?.[collectionKey])) return data[collectionKey]
  for (const key of ['magasins', 'users', 'materiels', 'reservations']) {
    if (Array.isArray(data?.[key])) return data[key]
  }
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.items)) return data.items
  return []
}

export async function list(path, params, collectionKey) {
  const { data } = await api.get(path, { params })
  return getCollection(data, collectionKey)
}

export async function listPage(path, params, collectionKey) {
  const { data } = await api.get(path, { params })
  const items = getCollection(data, collectionKey)
  return { items, total: data?.pagination?.total ?? items.length }
}

export async function listAllPages(path, collectionKey, limit = 100) {
  const first = await listPage(path, { page: 1, limit }, collectionKey)
  const items = [...first.items]
  const pageCount = Math.ceil(first.total / limit)

  for (let page = 2; page <= pageCount; page += 1) {
    const result = await listPage(path, { page, limit }, collectionKey)
    items.push(...result.items)
  }

  return { items, total: first.total }
}
