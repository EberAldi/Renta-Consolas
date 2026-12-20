import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
})

// El panel de cliente y el de empleados guardan tokens distintos y pueden
// estar abiertos en el mismo navegador: cada uno usa solo el suyo.
const enPanelCliente = () => /^\/(cliente|login-cliente|registro)(\/|$)/.test(window.location.pathname)

api.interceptors.request.use(config => {
  const url = config.url.replace(/^\//, '')
  config.url = url.startsWith('api/') ? url : `api/${url}`

  const token = localStorage.getItem(enPanelCliente() ? 'clienteToken' : 'token')
  if (token) config.headers.Authorization = `Bearer ${token}`

  return config
})

// Token vencido o cerrado: se limpia y se vuelve al acceso con un aviso
api.interceptors.response.use(undefined, (error) => {
  const esAcceso = /^api\/auth\//.test(error.config?.url ?? '')
  if (error.response?.status !== 401 || esAcceso) return Promise.reject(error)

  const cliente = enPanelCliente()
  localStorage.removeItem(cliente ? 'clienteToken' : 'token')
  if (cliente) localStorage.removeItem('clienteUser')
  window.location.assign(`${cliente ? '/login-cliente' : '/login'}?expirada=1`)
  return new Promise(() => {}) // la página ya está cambiando; evita alertas extra
})

export default api
