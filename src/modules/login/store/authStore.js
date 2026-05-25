import { defineStore } from 'pinia'
import Swal from 'sweetalert2'
import api from '@/service/api.js'

function decodeJwt(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return {
      ...payload,
      id:   payload.id   ?? payload.userId ?? payload.sub,
      role: payload.role ?? payload.rol    ?? payload.tipo ?? payload.userRole ?? 'empleado',
    }
  } catch {
    return {}
  }
}

const SWAL_DARK = { background: '#12122a', color: '#fff', confirmButtonColor: '#685aff' }

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isLoading: false,
    isAuthenticated: false,
  }),

  getters: {
    getUser:     (state) => state.user,
    getUserRole: (state) => state.user?.role ?? null,
  },

  actions: {

    // ─── Empleado ────────────────────────────────────────

    init() {
      const token = localStorage.getItem('token')
      if (token) {
        this.user = decodeJwt(token)
        this.isAuthenticated = true
      }
    },

    async login(email, password, router) {
      try {
        this.isLoading = true
        const { data } = await api.post('auth/login', { email, password })
        localStorage.setItem('token', data.token)
        this.user = decodeJwt(data.token)
        this.isAuthenticated = true
        router.push('/dashboard')
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'Credenciales incorrectas', ...SWAL_DARK })
      } finally {
        this.isLoading = false
      }
    },

    async register({ nombre, email, password }, router) {
      try {
        const { data } = await api.post('users', { name: nombre, email, password })
        localStorage.setItem('token', data.token)
        this.user = decodeJwt(data.token)
        this.isAuthenticated = true
        Swal.fire({ icon: 'success', title: '¡Cuenta creada!', ...SWAL_DARK, timer: 2000, showConfirmButton: false })
        router.push('/dashboard')
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error al registrarse', text: error?.response?.data?.message ?? 'No se pudo crear la cuenta', ...SWAL_DARK })
      }
    },

    async logout(router) {
      const result = await Swal.fire({
        icon: 'question',
        title: '¿Cerrar sesión?',
        showCancelButton: true,
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar',
        cancelButtonColor: '#EF4444',
        ...SWAL_DARK,
      })
      if (!result.isConfirmed) return
      try { await api.post('auth/logout') } catch { /* limpiamos igual */ }
      localStorage.removeItem('token')
      this.user = null
      this.isAuthenticated = false
      router.push('/login')
    },

    // ─── Auth0 / Google ──────────────────────────────────

    // Clientes vía Auth0 (maneja Google internamente)
    // El backend findOrCreateFromAuth0 busca/crea en tabla clientes
    async loginConAuth0() {
      try {
        const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:3000'
        const res  = await fetch(`${base}/api/auth/auth0/status`).catch(() => null)
        if (res && !res.ok) {
          const body = await res.json().catch(() => ({}))
          if (body.message?.toLowerCase().includes('auth0')) {
            Swal.fire({ icon: 'error', title: 'Google no disponible', text: 'El login con Google no está configurado en el servidor. Usa email y contraseña.', ...SWAL_DARK })
            return
          }
        }
        window.location.href = `${base}/api/auth/auth0?prompt=select_account`
      } catch {
        window.location.href = `${(import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')}/api/auth/auth0?prompt=select_account`
      }
    },

    // Callback compartido — detecta el tipo por el role del JWT
    async handleAuth0Callback(token, router) {
      try {
        const decoded = decodeJwt(token)

        if (decoded.role === 'cliente') {
          // Guardar en la clave que usa clienteStore
          localStorage.setItem('clienteToken', token)
          localStorage.setItem('clienteUser', JSON.stringify(decoded))

          // Activar clienteStore sin reinventar la lógica de init()
          const { useClienteStore } = await import('../../cliente/store/clienteStore.js')
          const clienteStore = useClienteStore()
          clienteStore.user = decoded
          clienteStore.isAuthenticated = true

          router.push('/cliente/inicio')
        } else {
          // Empleado
          localStorage.setItem('token', token)
          this.user = decoded
          this.isAuthenticated = true
          router.push('/dashboard')
        }

      } catch {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Token inválido recibido', ...SWAL_DARK })
        router.push('/login')
      }
    },
  },
})
