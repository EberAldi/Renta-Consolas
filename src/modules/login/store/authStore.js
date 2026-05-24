import { defineStore } from 'pinia'
import Swal from 'sweetalert2'
import api from '@/service/api.js'

function decodeJwt(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    console.log('[JWT payload]', payload) // temporal: ver qué campos devuelve el backend
    return {
      ...payload,
      id:   payload.id   ?? payload.userId ?? payload.sub,
      role: payload.role ?? payload.rol   ?? payload.tipo ?? payload.userRole ?? 'empleado',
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
    isGoogleLoading: false,
    isAuthenticated: false,
  }),

  getters: {
    getUser: (state) => state.user,
    getUserRole: (state) => state.user?.role ?? null,
  },

  actions: {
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
        Swal.fire({
          icon: 'success',
          title: '¡Cuenta creada!',
          text: 'Bienvenido a Kairo Gaming',
          ...SWAL_DARK,
          timer: 2000,
          showConfirmButton: false,
        })
        router.push('/dashboard')
      } catch (error) {
        console.error(error)
        Swal.fire({
          icon: 'error',
          title: 'Error al registrarse',
          text: error?.response?.data?.message ?? 'No se pudo crear la cuenta',
          ...SWAL_DARK,
        })
      }
    },

    async loginWithGoogle(_router) {
      try {
        this.isGoogleLoading = true
        const { data } = await api.get('auth/google')
        if (data.url) window.location.href = data.url
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo conectar con Google. Intenta de nuevo.', ...SWAL_DARK })
      } finally {
        this.isGoogleLoading = false
      }
    },

    async handleGoogleCallback(code, router) {
      try {
        this.isLoading = true
        const { data } = await api.post('auth/google/callback', { code })
        localStorage.setItem('token', data.token)
        this.user = decodeJwt(data.token)
        this.isAuthenticated = true
        router.push('/dashboard')
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'Autenticación con Google fallida.', ...SWAL_DARK })
        router.push('/')
      } finally {
        this.isLoading = false
      }
    },

    logout(router) {
      Swal.fire({
        icon: 'question',
        title: '¿Cerrar sesión?',
        showCancelButton: true,
        confirmButtonText: 'Sí, salir',
        cancelButtonText: 'Cancelar',
        cancelButtonColor: '#EF4444',
        ...SWAL_DARK,
      }).then((result) => {
        if (result.isConfirmed) {
          localStorage.removeItem('token')
          this.user = null
          this.isAuthenticated = false
          router.push('/')
        }
      })
    },
  },
})
