import { defineStore } from 'pinia'
import Swal from 'sweetalert2'
import api from '@/service/api.js'

const SWAL_DARK = { background: '#12122a', color: '#fff', confirmButtonColor: '#685aff' }

export const useUsuariosStore = defineStore('usuarios', {
  state: () => ({
    usuarios: [],
    isLoading: false,
    modalVisible: false,
  }),

  actions: {
    async fetchUsuarios() {
      try {
        this.isLoading = true
        const { data } = await api.get('users')
        this.usuarios = data
      } catch (e) {
        console.error(e)
      } finally {
        this.isLoading = false
      }
    },

    async crearUsuario({ name, email, password, role }) {
      try {
        this.isLoading = true
        const { data } = await api.post('users', { name, email, password, role })
        this.usuarios.push(data.user ?? data)
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado',
          ...SWAL_DARK,
          timer: 1500,
          showConfirmButton: false,
        })
        this.modalVisible = false
        return true
      } catch (e) {
        console.error(e)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: e?.response?.data?.message ?? 'No se pudo crear el usuario',
          ...SWAL_DARK,
        })
        return false
      } finally {
        this.isLoading = false
      }
    },

    async eliminarUsuario(id) {
      const result = await Swal.fire({
        title: '¿Eliminar usuario?',
        text: 'Esta acción no se puede deshacer',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
        ...SWAL_DARK,
      })
      if (!result.isConfirmed) return
      try {
        await api.delete(`users/${id}`)
        this.usuarios = this.usuarios.filter((u) => u.id !== id)
        Swal.fire({ icon: 'success', title: 'Eliminado', ...SWAL_DARK, timer: 1200, showConfirmButton: false })
      } catch (e) {
        console.error(e)
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar', ...SWAL_DARK })
      }
    },
  },
})
