import { defineStore } from 'pinia'
import Swal, { metodoPagoHtml, mostrarEstadoPago, nombreMetodo, qrPagoHtml } from '@/service/alerts'
import api from '../../../../service/api.js'
import { useAuthStore } from '../../../login/store/authStore.js'

export const usePosStore = defineStore('pos', {
  state: () => ({
    modalAbierto: false,

    ventaActiva: null,

    carrito: [],

    // productos reales desde BD
    menu: [],

    // juegos reales desde BD
    juegos: [],

    cargando: false,
  }),

  getters: {
    totalCarrito: (state) =>
      state.carrito.reduce(
        (acc, i) => acc + Number(i.precio) * i.cantidad,
        0
      ),

    totalConRenta: (state) => (precioRenta) =>
      state.carrito.reduce(
        (acc, i) => acc + Number(i.precio) * i.cantidad,
        0
      ) + precioRenta,

    itemEnCarrito: (state) => (id) =>
      state.carrito.find((i) => i.id === id) ?? null,
  },

  actions: {
    // =========================================================
    // ABRIR MODAL
    // =========================================================
    async abrirVenta(consola) {
      try {
        this.cargando = true

        this.ventaActiva = consola
        this.carrito = []

        // cargar productos
        await this.obtenerProductos()

        // cargar juegos de esa consola
        await this.obtenerJuegosPorConsola(consola.id)

        this.modalAbierto = true
      } catch (error) {
        console.error(error)

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'No se pudo abrir la venta',
        })
      } finally {
        this.cargando = false
      }
    },

    cerrarVenta() {
      this.modalAbierto = false
      this.ventaActiva = null
      this.carrito = []
      this.juegos = []
    },

    // =========================================================
    // PRODUCTOS
    // =========================================================
    async obtenerProductos() {
      const { data } = await api.get(`/productos`)

      this.menu = data.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        precio: Number(p.precio),
        categoria: p.categoria,
        stock: p.stock,
      }))
    },

    // =========================================================
    // JUEGOS
    // =========================================================
    async obtenerJuegosPorConsola(consolaId) {
  const { data } = await api.get(
    `juegos/consola/${consolaId}`
  )

  this.juegos = data.map((juego) => ({
    id: juego.id,
    nombre: juego.nombre,
    genero: juego.genero || 'Videojuego',
    descripcion: juego.descripcion || 'Sin descripción',
  }))
},
    // =========================================================
    // CARRITO
    // =========================================================
    agregarItem(item) {
      if (item.stock <= 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Sin stock',
          text: `No hay stock disponible de ${item.nombre}`,
        })

        return
      }

      const existe = this.carrito.find((i) => i.id === item.id)

      if (existe) {
        if (existe.cantidad >= item.stock) {
          Swal.fire({
            icon: 'warning',
            title: 'Stock insuficiente',
            text: `Solo hay ${item.stock} unidades disponibles`,
          })

          return
        }

        existe.cantidad++
      } else {
        this.carrito.push({
          ...item,
          cantidad: 1,
        })
      }
    },

    quitarItem(id) {
      const existe = this.carrito.find((i) => i.id === id)

      if (!existe) return

      if (existe.cantidad > 1) {
        existe.cantidad--
      } else {
        this.carrito = this.carrito.filter(
          (i) => i.id !== id
        )
      }
    },

    // =========================================================
    // COBRAR
    // =========================================================
  async cobrar({ duracionHoras, juegoSeleccionado }) {
    try {
      const authStore = useAuthStore()

      // ── Abrir sesión (sin cobro de renta) ─────────────
      const sesionResponse = await api.post('/sesiones/abrir', {
        consolaId:  this.ventaActiva.id,
        empleadoId: authStore.user?.id ?? null,
        juegoId:    juegoSeleccionado?.id || null,
        duracionHoras,
      })
      const sesion = sesionResponse.data

      // Sin productos: solo iniciar sesión, el cobro de renta va al final
      if (this.carrito.length === 0) {
        await Swal.fire({
          icon: 'success',
          title: 'Sesión iniciada',
          html: `<div><b>Sesión #${sesion.id}</b><br><br>Sin extras registrados</div>`,
          timer: 2200,
          showConfirmButton: false,
        })
        this.cerrarVenta()
        return
      }

      // ── Con productos: cobrar solo los extras ─────────
      const totalExtras = this.totalCarrito

      const metodoPago = await new Promise((resolve) => {
        let seleccionado = false
        Swal.fire({
          title: 'Método de pago (extras)',
          html: metodoPagoHtml,
          showConfirmButton: false,
          showCloseButton: true,
          didOpen: () => {
            document.getElementById('btn-efectivo').onclick = () => { seleccionado = true; resolve('efectivo'); Swal.close() }
            document.getElementById('btn-qr').onclick      = () => { seleccionado = true; resolve('qr');       Swal.close() }
          },
          willClose: () => { if (!seleccionado) resolve(null) },
        })
      })

      if (!metodoPago) return

      let pagoId = null

      if (metodoPago === 'efectivo') {
        const { data } = await api.post('/pagos/efectivo', { total: totalExtras })
        pagoId = data.pago.id
      }

      if (metodoPago === 'qr') {
        const { data } = await api.post('/pagos/qr', {
          total: totalExtras,
          titulo: `Extras sesión #${sesion.id}`,
        })
        pagoId = data.pagoId

        let pagoAprobado = false
        let intervalPago = null

        await new Promise((resolve) => {
          Swal.fire({
            title: 'Escanea el QR',
            html: qrPagoHtml({ qr: data.qr, initPoint: data.initPoint, total: totalExtras }),
            showConfirmButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              const ESTADOS_ERROR = ['fallido', 'rechazado', 'cancelado', 'devuelto', 'contracargo']
              intervalPago = setInterval(async () => {
                try {
                  const { data: s } = await api.get(`/pagos/${data.pagoId}`)

                  if (s.estado === 'completado') {
                    pagoAprobado = true
                    clearInterval(intervalPago)
                    mostrarEstadoPago(true)
                    setTimeout(() => { Swal.close(); resolve() }, 1200)
                    return
                  }

                  if (ESTADOS_ERROR.includes(s.estado)) {
                    clearInterval(intervalPago)
                    mostrarEstadoPago(false)
                    setTimeout(() => { Swal.close(); resolve() }, 1500)
                  }
                } catch (error) {
                  console.error(error)
                }
              }, 3000)
            },
            willClose: () => {
              if (intervalPago) clearInterval(intervalPago)
              resolve()
            },
          })
        })

        if (!pagoAprobado) return
      }

      // ── Registrar venta de extras ─────────────────────
      await api.post('/ventas', {
        empleadoId: authStore.user?.id ?? null,
        sesionId:   sesion.id,
        pagoId,
        items: this.carrito.map((item) => ({
          productoId: item.id,
          cantidad:   item.cantidad,
        })),
      })

      await Swal.fire({
        icon: 'success',
        title: 'Extras registrados',
        html: `
          <div>
            <b>Sesión #${sesion.id}</b><br><br>
            Método: <b>${nombreMetodo(metodoPago)}</b><br><br>
            Total extras: <b>$${totalExtras}</b>
          </div>
        `,
        timer: 2600,
        showConfirmButton: false,
      })

      this.cerrarVenta()

    } catch (error) {
      console.error(error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.response?.data?.message || 'No se pudo registrar la venta',
      })
    }
  }
  },
})