import { defineStore } from 'pinia'
import api from '@/service/api'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    stats: {
      consolasActivas: 0,
      rentasHoy: 0,
      clientesHoy: 0,
      productosVendidos: 0,
    },

    ingresosDelDia: 0,
    rentasActivas: [],
    ultimasVentas: [],
    ventasSemana: [],
    consolasTop: [],
    loading: false,
  }),

  getters: {
    totalIngresos: (state) =>
      `$${Number(state.ingresosDelDia).toLocaleString('es-MX')}`,
  },

  actions: {

    async cargarDashboard() {
      try {
        this.loading = true

        const [
          stats,
          rentas,
          ingresos,
          ventas,
        ] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/rentas-activas'),
          api.get('/dashboard/ingresos'),
          api.get('/dashboard/ultimas-ventas'),
        ])

        this.stats          = stats.data
        this.rentasActivas  = rentas.data
        this.ingresosDelDia = ingresos.data.total
        this.ultimasVentas  = ventas.data

        // Gráficas — endpoints opcionales
        try {
          const [semana, top] = await Promise.all([
            api.get('/dashboard/ventas-semana'),
            api.get('/dashboard/consolas-top'),
          ])
          this.ventasSemana = semana.data
          this.consolasTop  = top.data
        } catch { /* si el backend aún no los tiene, no rompemos */ }

      } catch (error) {
        console.error('Error dashboard:', error)
      } finally {
        this.loading = false
      }
    },
  },
})