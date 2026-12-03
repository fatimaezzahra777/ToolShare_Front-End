import { handleApiError } from './responseHandlers.js'

afterEach(() => sessionStorage.clear())

test('a 401 clears the session and emits the global logout event', async () => {
  const error = { config: { url: '/materiels' }, response: { status: 401 } }
  const onUnauthorized = jest.fn()
  sessionStorage.setItem('toolshare_token', 'test-token')
  window.addEventListener('auth:unauthorized', onUnauthorized)

  await expect(handleApiError(error)).rejects.toBe(error)

  expect(sessionStorage.getItem('toolshare_token')).toBeNull()
  expect(onUnauthorized).toHaveBeenCalledTimes(1)
  window.removeEventListener('auth:unauthorized', onUnauthorized)
})

test('a 403 emits the global forbidden event without logging out', async () => {
  const error = { config: { url: '/admin/gestionnaires/1/magasin' }, response: { status: 403 } }
  const onForbidden = jest.fn()
  sessionStorage.setItem('toolshare_token', 'test-token')
  window.addEventListener('auth:forbidden', onForbidden)

  await expect(handleApiError(error)).rejects.toBe(error)

  expect(onForbidden).toHaveBeenCalledTimes(1)
  expect(sessionStorage.getItem('toolshare_token')).toBe('test-token')
  window.removeEventListener('auth:forbidden', onForbidden)
})

test('login 403 responses remain on the login form', async () => {
  const onForbidden = jest.fn()
  sessionStorage.setItem('toolshare_token', 'test-token')
  window.addEventListener('auth:forbidden', onForbidden)

  await expect(handleApiError({ config: { url: '/auth/login' }, response: { status: 403 } })).rejects.toBeDefined()

  expect(onForbidden).not.toHaveBeenCalled()
  expect(sessionStorage.getItem('toolshare_token')).toBe('test-token')
  window.removeEventListener('auth:forbidden', onForbidden)
})
