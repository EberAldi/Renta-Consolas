import { defineStore } from 'pinia'
import Swal from '@/service/alerts'
import api from '@/service/api.js'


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
        Swal.fire({
          icon: 'error',
          title: 'No se cargaron los usuarios',
          text: e?.response?.data?.message ?? 'No hay conexión con el servidor',
        })
      } finally {
        this.isLoading = false
      }
    },

    async crearUsuario({ name, email, password, rol }) {
      try {
        this.isLoading = true
        const { data } = await api.post('users', { name, email, password, rol })
        this.usuarios.push(data.user ?? data)
        Swal.fire({
          icon: 'success',
          title: 'Usuario creado',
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
        confirmButtonText: 'Eliminar',
        cancelButtonText: 'Cancelar',
      })
      if (!result.isConfirmed) return
      try {
        await api.delete(`users/${id}`)
        this.usuarios = this.usuarios.filter((u) => u.id !== id)
        Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1200, showConfirmButton: false })
      } catch (e) {
        console.error(e)
        Swal.fire({ icon: 'error', title: 'Error', text: e?.response?.data?.message ?? 'No se pudo eliminar' })
      }
    },
  },
})
