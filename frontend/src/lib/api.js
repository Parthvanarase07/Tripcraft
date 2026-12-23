export async function authFetch(url, options = {}) {
  const token = localStorage.getItem('tripcraft_token')
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
  const response = await fetch(url, { ...options, headers })
  if (response.status === 401) {
    localStorage.removeItem('tripcraft_token')
    localStorage.removeItem('tripcraft_user')
    window.dispatchEvent(new Event('tripcraft:unauthorized'))
  }
  return response
}
