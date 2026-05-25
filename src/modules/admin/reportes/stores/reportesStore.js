import { defineStore } from 'pinia'
import api from '@/service/api.js'

export const useReportesStore = defineStore('reportes', {
  state: () => ({
    ventas: [],
    reservaciones: [],
    rankingClientes: [],
    sesionesDetalle: [],
    loadingVentas: false,
    loadingReservaciones: false,
    loadingRanking: false,
    loadingSesiones: false,
  }),

  getters: {
    resumenVentas: (state) => ({
      total: state.ventas.length,
      monto: state.ventas.reduce((acc, v) => acc + Number(v.total ?? 0), 0),
      efectivo: state.ventas.filter((v) => v.metodoPago === 'efectivo').length,
      qr: state.ventas.filter((v) => v.metodoPago === 'qr').length,
    }),

    resumenReservaciones: (state) => ({
      total: state.reservaciones.length,
      pendientes: state.reservaciones.filter((r) => r.estado === 'pendiente').length,
      activas: state.reservaciones.filter((r) => r.estado === 'activa').length,
      completadas: state.reservaciones.filter((r) => r.estado === 'completada').length,
      canceladas: state.reservaciones.filter((r) => r.estado === 'cancelada').length,
    }),
  },

  actions: {
    async fetchVentas() {
      try {
        this.loadingVentas = true
        const { data } = await api.get('ventas')
        this.ventas = data
      } catch (e) {
        console.error(e)
      } finally {
        this.loadingVentas = false
      }
    },

    async fetchReservaciones() {
      try {
        this.loadingReservaciones = true
        const { data } = await api.get('reservaciones')
        this.reservaciones = data
      } catch (e) {
        console.error(e)
      } finally {
        this.loadingReservaciones = false
      }
    },

    async fetchRankingClientes() {
      try {
        this.loadingRanking = true
        const { data } = await api.get('clientes/ranking')
        this.rankingClientes = data
      } catch (e) {
        console.error(e)
      } finally {
        this.loadingRanking = false
      }
    },

    async fetchSesionesDetalle() {
      try {
        this.loadingSesiones = true
        const { data } = await api.get('sesiones')
        this.sesionesDetalle = data
      } catch (e) {
        console.error(e)
      } finally {
        this.loadingSesiones = false
      }
    },

    async cancelarReservacion(id) {
      await api.patch(`reservaciones/${id}/cancelar`)
      await this.fetchReservaciones()
    },

    async confirmarReservacion({ id, clienteId, consolaId, duracionHoras, fechaInicio }) {
      await api.patch(`reservaciones/${id}/confirmar`, {
        clienteId,
        consolaId,
        duracionHoras,
        fechaInicio,
      })
      await this.fetchReservaciones()
    },
  },
})
