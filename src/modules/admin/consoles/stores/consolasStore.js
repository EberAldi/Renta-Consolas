import { defineStore } from 'pinia'
import Swal from '@/service/alerts'
import api from '../../../../service/api.js'

export const useConsolasStore = defineStore('consolas', {
  state: () => ({
    filtroActivo: 'todas',
    consolas: [],
    isLoading: false,
    modalVisible: false,
    consolaEditar: null,
  }),

  getters: {
    consolasFiltradas: (state) => {
      if (state.filtroActivo === 'todas') return state.consolas
      return state.consolas.filter((c) => c.estado === state.filtroActivo)
    },
    resumen: (state) => ({
      disponibles:   state.consolas.filter((c) => c.estado === 'disponible').length,
      ocupadas:      state.consolas.filter((c) => c.estado === 'ocupada').length,
      mantenimiento: state.consolas.filter((c) => c.estado === 'mantenimiento').length,
    }),
    ingresosEstimados: (state) => {
      const total = state.consolas
        .filter((c) => c.estado === 'ocupada')
        .reduce((acc, c) => acc + c.precioPorHora, 0)
      return `$${total.toLocaleString('es-MX')}`
    },
    colorEstado: () => (estado) =>
      ({
        disponible:    { bg: 'var(--nx-ok-soft)', text: 'var(--nx-ok)', barra: 'var(--nx-ok)' },
        ocupada:       { bg: 'var(--nx-danger-soft)', text: 'var(--nx-danger)', barra: 'var(--nx-danger)' },
        mantenimiento: { bg: 'var(--nx-raised)', text: 'var(--nx-text-2)', barra: 'var(--nx-muted)' },
      }[estado] ?? { bg: 'var(--nx-raised)', text: 'var(--nx-text-2)', barra: 'var(--nx-muted)' }),
  },

  actions: {
    setFiltro(filtro) {
      this.filtroActivo = filtro
    },

    abrirModal() { this.consolaEditar = null; this.modalVisible = true },
    abrirModalEditar(consola) { this.consolaEditar = consola; this.modalVisible = true },
    cerrarModal() { this.modalVisible = false; this.consolaEditar = null },

    async fetchConsolas() {
      try {
        this.isLoading = true
        const { data } = await api.get('/consolas')
        this.consolas = data.map((c) => ({
          ...c,
          controles: c.controles?.length ?? 0,
        }))
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron cargar las consolas' })
      } finally {
        this.isLoading = false
      }
    },

    // payload = { nombre, marca, precioPorHora }
    // controles = [{ estado: 'disponible' }, { estado: 'dañado' }, ...]
    // consolasStore.js — action crearConsola
async crearConsola(payload, controles = []) {
  try {
    this.isLoading = true

    // Un solo request — backend crea consola y controles juntos
    const { data: consola } = await api.post('/consolas', {
      nombre:        payload.nombre,
      marca:         payload.marca,
      precioPorHora: payload.precioPorHora,
      controles,     // [{ estado: 'disponible' }, { estado: 'dañado' }]
    })

    this.consolas.push({
      ...consola,
      controles: consola.controles?.length ?? 0,
    })

    Swal.fire({ icon: 'success', title: 'Consola creada', showConfirmButton: false, timer: 1500 })
    this.cerrarModal()
  } catch (error) {
    console.error(error)
    Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo crear la consola' })
  } finally {
    this.isLoading = false
  }
},

    async editarConsola(id, payload) {
      try {
        this.isLoading = true
        const { data } = await api.put(`/consolas/${id}`, {
          nombre:        payload.nombre,
          marca:         payload.marca,
          precioPorHora: payload.precioPorHora,
        })
        const index = this.consolas.findIndex((c) => c.id === id)
        if (index !== -1) this.consolas[index] = { ...this.consolas[index], ...data, controles: data.controles?.length ?? this.consolas[index].controles }
        Swal.fire({ icon: 'success', title: 'Consola actualizada', showConfirmButton: false, timer: 1500 })
        this.cerrarModal()
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: error.response?.data?.message ?? 'No se pudo actualizar la consola' })
      } finally {
        this.isLoading = false
      }
    },

    async cambiarEstado(id, estado) {
      try {
        const { data } = await api.patch(`/consolas/${id}/estado`, { estado })
        const index = this.consolas.findIndex((c) => c.id === id)
        if (index !== -1) this.consolas[index].estado = data.estado
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo cambiar el estado' })
      }
    },

    async eliminarConsola(id) {
      const confirm = await Swal.fire({
        title: '¿Eliminar consola?',
        text: 'Esta acción no se puede deshacer',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
      })
      if (!confirm.isConfirmed) return
      try {
        await api.delete(`/consolas/${id}`)
        this.consolas = this.consolas.filter((c) => c.id !== id)
        Swal.fire({ icon: 'success', title: 'Eliminada', showConfirmButton: false, timer: 1200 })
      } catch (error) {
        console.error(error)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar' })
      }
    },
  },
})