import { defineStore } from 'pinia'
import Swal from '@/service/alerts'
import api from '@/service/api.js'


export const useClienteStore = defineStore('cliente', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    reservaciones: [],
    puntos: 0,
    historialPuntos: [],
    consolas: [],
    productosCanjeables: [],
  }),

  getters: {
    reservacionesProximas: (state) =>
      state.reservaciones.filter((r) => r.estado === 'pendiente' || r.estado === 'activa'),
    reservacionesPasadas: (state) =>
      state.reservaciones.filter((r) => r.estado === 'completada' || r.estado === 'cancelada'),
  },

  actions: {
    init() {
      const token = localStorage.getItem('clienteToken')
      if (token) {
        try {
          const stored = localStorage.getItem('clienteUser')
          this.user = stored ? JSON.parse(stored) : null
          this.isAuthenticated = !!this.user
        } catch {
          localStorage.removeItem('clienteToken')
          localStorage.removeItem('clienteUser')
        }
      }
    },

    async login(email, password, router) {
      try {
        this.isLoading = true
        const { data } = await api.post('auth/cliente/login', { email, password })
        localStorage.setItem('clienteToken', data.token)
        localStorage.setItem('clienteUser', JSON.stringify(data.cliente))
        this.user = data.cliente
        this.isAuthenticated = true
        router.push('/cliente/inicio')
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: error.response ? 'Correo o contraseña incorrectos' : 'No hay conexión con el servidor' })
      } finally {
        this.isLoading = false
      }
    },

    async register({ nombre, email, password }, router) {
      try {
        this.isLoading = true
        const { data } = await api.post('clientes', { nombre, email, password })
        localStorage.setItem('clienteToken', data.token)
        localStorage.setItem('clienteUser', JSON.stringify(data.cliente))
        this.user = data.cliente
        this.isAuthenticated = true
        Swal.fire({
          icon: 'success',
          title: 'Cuenta creada',
          text: 'Bienvenido a NXSUS Gaming',
          timer: 2000,
          showConfirmButton: false,
        })
        router.push('/cliente/inicio')
      } catch (error) {
        console.error(error)
        Swal.fire({
          icon: 'error',
          title: 'Error al registrarse',
          text: error?.response?.data?.message ?? 'No se pudo crear la cuenta',
        })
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
      }).then((result) => {
        if (result.isConfirmed) {
          localStorage.removeItem('clienteToken')
          localStorage.removeItem('clienteUser')
          this.user = null
          this.isAuthenticated = false
          this.reservaciones = []
          this.puntos = 0
          router.push('/')
        }
      })
    },

    async fetchReservaciones() {
      try {
        const clienteId = this.user?.id
        if (!clienteId) return
        const { data } = await api.get(`clientes/${clienteId}/reservaciones`)
        this.reservaciones = Array.isArray(data) ? data : []
      } catch (error) {
        console.error(error)
      }
    },

    async createReserva(payload) {
      try {
        this.isLoading = true
        await api.post('reservaciones', { ...payload, clienteId: this.user?.id })
        await this.fetchReservaciones()
        Swal.fire({
          icon: 'success',
          title: 'Reserva creada',
          text: 'Tu sesión ha sido reservada',
          timer: 2000,
          showConfirmButton: false,
        })
        return true
      } catch (error) {
        console.error(error)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.response?.data?.message ?? 'No se pudo crear la reserva',
        })
        return false
      } finally {
        this.isLoading = false
      }
    },

    async cancelarReserva(id) {
      try {
        await api.patch(`reservaciones/${id}/cancelar`)
        await this.fetchReservaciones()
        Swal.fire({
          icon: 'success',
          title: 'Reserva cancelada',
          text: 'Tu reserva ha sido cancelada correctamente',
          timer: 1800,
          showConfirmButton: false,
        })
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo cancelar la reserva' })
      }
    },

    async fetchPuntos() {
      try {
        const clienteId = this.user?.id
        if (!clienteId) return
        const { data } = await api.get(`clientes/${clienteId}/puntos`, { params: { limit: 20 } })
        this.puntos = data.puntosActuales ?? 0
        this.historialPuntos = (data.movimientos ?? []).map((m) => ({
          concepto: m.descripcion,
          fecha:    m.creadoEn,
          puntos:   m.puntos,
          tipo:     m.tipo,
        }))
      } catch (error) {
        console.error(error)
      }
    },

    async fetchConsolas() {
      try {
        const { data } = await api.get('consolas')
        this.consolas = data
      } catch (error) {
        console.error(error)
      }
    },

    async fetchProductosCanjeables() {
      try {
        const { data } = await api.get('productos')
        this.productosCanjeables = data.filter((p) => p.disponibleConPuntos && p.stock > 0)
      } catch (error) {
        console.error(error)
      }
    },

    async canjearProducto(productoId) {
      try {
        const clienteId = this.user?.id
        if (!clienteId) return null
        const { data } = await api.post('ventas/puntos', {
          clienteId,
          items: [{ productoId, cantidad: 1 }],
        })
        await this.fetchPuntos()
        await this.fetchProductosCanjeables()
        return data
      } catch (error) {
        console.error(error)
        Swal.fire({
          icon: 'error',
          title: 'No se pudo canjear',
          text: error?.response?.data?.message ?? 'Puntos insuficientes o producto sin stock',
        })
        return null
      }
    },
  },
})
