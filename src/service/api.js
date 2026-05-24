import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
})

api.interceptors.request.use(config => {
  const url = config.url.replace(/^\//, '')
  config.url = url.startsWith('api/') ? url : `api/${url}`

  const token = localStorage.getItem('token') || localStorage.getItem('clienteToken')
  if (token) config.headers.Authorization = `Bearer ${token}`

  return config
})

export default api
