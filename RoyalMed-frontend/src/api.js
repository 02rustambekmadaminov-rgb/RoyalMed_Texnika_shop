const apiBaseUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export function subscribeToProductUpdates(onUpdate) {
  const source = new EventSource(`${apiBaseUrl}/events`)
  source.addEventListener('products', onUpdate)
  return () => source.close()
}

export async function apiRequest(path, { method = 'GET', body, token, signal } = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    ...(signal ? { signal } : {}),
  })

  if (response.status === 204) return null
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(result?.error || `Server xatosi (${response.status}).`)
  }
  return result
}
