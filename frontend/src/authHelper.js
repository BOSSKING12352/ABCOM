let token = localStorage.getItem('token') || null
export function setAuthToken(t){ token = t }
export function clearAuthToken(){ token = null }

async function refresh() {
  const res = await fetch('http://localhost:4000/api/refresh', { method: 'POST', credentials: 'include' })
  if(!res.ok) throw new Error('refresh failed')
  const j = await res.json()
  localStorage.setItem('token', j.token)
  token = j.token
  return j.token
}

export async function fetchWithAuth(url, opts = {}){
  opts.headers = opts.headers || {}
  if (token) opts.headers['Authorization'] = 'Bearer ' + token
  opts.credentials = 'include'
  let res = await fetch(url, opts)
  if (res.status === 401) {
    try {
      const newToken = await refresh()
      opts.headers['Authorization'] = 'Bearer ' + newToken
      res = await fetch(url, opts)
    } catch (e) {
      // refresh failed
      throw e
    }
  }
  return res
}
