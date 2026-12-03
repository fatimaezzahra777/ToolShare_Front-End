const TOKEN_KEY = 'toolshare_token'

export function handleApiError(error) {
  const status = error.response?.status
  const isLogin = error.config?.url?.includes('/auth/login')

  if (status === 401 && !isLogin) {
    sessionStorage.removeItem(TOKEN_KEY)
    window.dispatchEvent(new Event('auth:unauthorized'))
  }
  if (status === 403 && !isLogin) {
    window.dispatchEvent(new Event('auth:forbidden'))
  }

  return Promise.reject(error)
}
