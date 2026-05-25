<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="pago-backdrop d-flex align-items-center justify-content-center p-3"
        @click.self="cerrar"
      >
        <div class="pago-box rounded-4 shadow-lg d-flex flex-column">

          <!-- HEADER -->
          <header class="pago-header d-flex justify-content-between align-items-center px-4 py-3">
            <div class="d-flex align-items-center gap-2">
              <div class="pago-icon-wrap">
                <font-awesome-icon icon="credit-card" />
              </div>
              <div>
                <p class="mb-0 fw-bold" style="color: #fff; font-size: 0.95rem">Cobro de sesión</p>
                <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.75rem">
                  {{ sesionId ? `Sesión #${sesionId}` : 'Venta directa' }}
                </p>
              </div>
            </div>
            <button class="btn-cerrar" @click="cerrar">✕</button>
          </header>

          <!-- BODY -->
          <div class="flex-grow-1 p-4 overflow-auto">

            <!-- IDLE: selector de método -->
            <div v-if="estado === 'idle'" class="d-flex flex-column gap-3">
              <p class="text-center fw-semibold mb-2" style="color: rgba(255,255,255,0.6); font-size: 0.85rem">
                Selecciona el método de pago
              </p>

              <button class="btn-metodo btn-qr-metodo" @click="iniciarQR">
                <font-awesome-icon icon="qrcode" style="font-size: 1.4rem" />
                <div>
                  <p class="mb-0 fw-bold" style="font-size: 0.95rem">QR Mercado Pago</p>
                  <p class="mb-0" style="font-size: 0.75rem; opacity: 0.7">El cliente escanea desde su celular</p>
                </div>
              </button>

              <button class="btn-metodo btn-efectivo-metodo" @click="iniciarEfectivo">
                <font-awesome-icon icon="money-bill-wave" style="font-size: 1.4rem" />
                <div>
                  <p class="mb-0 fw-bold" style="font-size: 0.95rem">Efectivo</p>
                  <p class="mb-0" style="font-size: 0.75rem; opacity: 0.7">Cobro manual en caja</p>
                </div>
              </button>
            </div>

            <!-- GENERANDO QR -->
            <div v-else-if="estado === 'generando'" class="text-center py-4">
              <div class="spinner-border mb-3" style="color: #685aff; width: 2.5rem; height: 2.5rem" />
              <p style="color: rgba(255,255,255,0.5)">Generando QR…</p>
            </div>

            <!-- ESPERANDO PAGO QR -->
            <div v-else-if="estado === 'esperando'" class="d-flex flex-column align-items-center gap-3">

              <!-- QR -->
              <div class="qr-wrapper">
                <img :src="qrData.qr" alt="Escanea para pagar" class="qr-img" />
              </div>

              <!-- Monto -->
              <div class="text-center">
                <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.8rem">Total a cobrar</p>
                <p class="mb-0 fw-black" style="color: #f0ffc3; font-size: 2rem">${{ qrData.total }}</p>
              </div>

              <!-- Polling indicator -->
              <div class="polling-pill d-flex align-items-center gap-2">
                <span class="polling-dot" />
                <span>Esperando confirmación de pago…</span>
              </div>

              <!-- Abrir en MP -->
              <a
                :href="qrData.sandboxInitPoint || qrData.initPoint"
                target="_blank"
                class="btn-mp"
              >
                <font-awesome-icon icon="external-link-alt" class="me-2" />
                Abrir en Mercado Pago
              </a>

              <!-- Cancelar -->
              <button class="btn-link-cancel" @click="resetear">
                Cancelar pago
              </button>
            </div>

            <!-- PAGADO -->
            <div v-else-if="estado === 'pagado'" class="text-center py-3">
              <div class="success-icon-wrap mx-auto mb-3">
                <font-awesome-icon icon="check" style="font-size: 1.8rem; color: #6dffaa" />
              </div>
              <h3 class="fw-black mb-1" style="color: #6dffaa">¡Pago exitoso!</h3>
              <p style="color: rgba(255,255,255,0.5); font-size: 0.875rem">La sesión ha sido cobrada correctamente</p>
            </div>

            <!-- ERROR -->
            <div v-else-if="estado === 'error'" class="text-center py-3">
              <div class="error-icon-wrap mx-auto mb-3">
                <font-awesome-icon icon="times" style="font-size: 1.8rem; color: #ff6b6b" />
              </div>
              <h3 class="fw-bold mb-1" style="color: #ff6b6b">Ocurrió un error</h3>
              <p style="color: rgba(255,255,255,0.5); font-size: 0.875rem">{{ mensajeError }}</p>
              <button class="btn-reintentar mt-2" @click="resetear">Reintentar</button>
            </div>

          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import api from '@/service/api.js'

const POLL_INTERVAL = 5000
const POLL_TIMEOUT  = 5 * 60 * 1000

export default {
  name: 'ModalPago',

  props: {
    modelValue: { type: Boolean, default: false },
    sesionId:   { type: [Number, String], default: null },
  },

  emits: ['update:modelValue', 'pagado'],

  data() {
    return {
      estado: 'idle',
      qrData: null,
      mensajeError: '',
      _pollInterval: null,
      _pollTimeout: null,
    }
  },

  watch: {
    modelValue(val) {
      if (!val) this._limpiarPolling()
    },
  },

  beforeUnmount() {
    this._limpiarPolling()
  },

  methods: {

    cerrar() {
      if (this.estado === 'esperando') return
      this._limpiarPolling()
      this.$emit('update:modelValue', false)
      setTimeout(() => { this.estado = 'idle' }, 300)
    },

    resetear() {
      this._limpiarPolling()
      this.estado = 'idle'
      this.qrData = null
      this.mensajeError = ''
    },

    // ── QR ──────────────────────────────────────────────

    async iniciarQR() {
      try {
        this.estado = 'generando'
        const endpoint = this.sesionId
          ? `pagos/sesiones/${this.sesionId}/pago`
          : 'pagos/qr'
        const body = this.sesionId ? {} : { total: 0, titulo: 'Venta directa' }
        const method = this.sesionId ? 'post' : 'post'
        const { data } = await api[method](endpoint, body)
        this.qrData = data
        this.estado = 'esperando'
        this._iniciarPolling(data.pagoId)
      } catch (e) {
        this.mensajeError = e?.response?.data?.message ?? 'No se pudo generar el QR'
        this.estado = 'error'
      }
    },

    _iniciarPolling(pagoId) {
      this._limpiarPolling()

      const ESTADOS_ERROR = ['fallido', 'rechazado', 'cancelado', 'devuelto', 'contracargo']

      this._pollInterval = setInterval(async () => {
        try {
          const { data } = await api.get(`pagos/${pagoId}`)

          if (data.estado === 'completado') {
            this._limpiarPolling()
            this.estado = 'pagado'
            this.$emit('pagado')
            setTimeout(() => this.cerrarTrasExito(), 2000)
            return
          }

          if (ESTADOS_ERROR.includes(data.estado)) {
            this._limpiarPolling()
            this.mensajeError = this._mensajeEstadoMP(data.estado, data.mpStatus)
            this.estado = 'error'
          }
        } catch {
          // no interrumpimos el polling por errores transitorios
        }
      }, POLL_INTERVAL)

      this._pollTimeout = setTimeout(() => {
        this._limpiarPolling()
        this.mensajeError = 'El tiempo de espera del pago expiró. Intenta de nuevo.'
        this.estado = 'error'
      }, POLL_TIMEOUT)
    },

    _mensajeEstadoMP(estado, mpStatus) {
      if (estado === 'cancelado')   return 'El pago fue cancelado.'
      if (estado === 'devuelto')    return 'El pago fue devuelto.'
      if (estado === 'contracargo') return 'Se abrió un contracargo en este pago.'
      const detalles = {
        cc_rejected_insufficient_amount:      'Fondos insuficientes en la tarjeta.',
        cc_rejected_bad_filled_security_code: 'Código de seguridad inválido.',
        cc_rejected_bad_filled_date:          'Fecha de vencimiento incorrecta.',
        cc_rejected_bad_filled_other:         'Error en los datos de la tarjeta.',
        cc_rejected_call_for_authorize:       'Llama a tu banco para autorizar el pago.',
        cc_rejected_other_reason:             'Tu banco rechazó el pago.',
      }
      return detalles[mpStatus] ?? 'El pago fue rechazado. Intenta con otra tarjeta.'
    },

    _limpiarPolling() {
      clearInterval(this._pollInterval)
      clearTimeout(this._pollTimeout)
      this._pollInterval = null
      this._pollTimeout = null
    },

    cerrarTrasExito() {
      this.$emit('update:modelValue', false)
      setTimeout(() => { this.estado = 'idle' }, 300)
    },

    // ── Efectivo ─────────────────────────────────────────

    async iniciarEfectivo() {
      try {
        this.estado = 'generando'
        if (this.sesionId) {
          await api.patch(`pagos/sesiones/${this.sesionId}/efectivo`)
        } else {
          await api.post('pagos/efectivo', { total: 0 })
        }
        this.estado = 'pagado'
        this.$emit('pagado')
        setTimeout(() => this.cerrarTrasExito(), 2000)
      } catch (e) {
        this.mensajeError = e?.response?.data?.message ?? 'No se pudo registrar el pago'
        this.estado = 'error'
      }
    },
  },
}
</script>

<style scoped>
/* Backdrop */
.pago-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.6);
  z-index: 1055;
  backdrop-filter: blur(6px);
}

/* Box */
.pago-box {
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  background: #12122a;
  border: 1px solid rgba(104,90,255,0.25);
}

/* Header */
.pago-header {
  background: rgba(104,90,255,0.1);
  border-bottom: 1px solid rgba(104,90,255,0.2);
}
.pago-icon-wrap {
  width: 36px; height: 36px;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff; font-size: 0.9rem;
}
.btn-cerrar {
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.4rem;
  color: rgba(255,255,255,0.5);
  font-size: 0.85rem;
  padding: 0.2rem 0.55rem;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.btn-cerrar:hover { background: rgba(255,107,107,0.2); color: #ff6b6b; border-color: rgba(255,107,107,0.3); }

/* Método buttons */
.btn-metodo {
  display: flex; align-items: center; gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  border: 1px solid;
  cursor: pointer;
  text-align: left;
  transition: background 0.2s, border-color 0.2s, transform 0.1s;
  color: #fff;
}
.btn-metodo:hover { transform: translateY(-1px); }

.btn-qr-metodo {
  background: rgba(104,90,255,0.1);
  border-color: rgba(104,90,255,0.3);
}
.btn-qr-metodo:hover { background: rgba(104,90,255,0.18); border-color: #685aff; }

.btn-efectivo-metodo {
  background: rgba(109,255,170,0.08);
  border-color: rgba(109,255,170,0.25);
}
.btn-efectivo-metodo:hover { background: rgba(109,255,170,0.15); border-color: #6dffaa; }

/* QR */
.qr-wrapper {
  padding: 0.75rem;
  background: #fff;
  border-radius: 0.75rem;
  display: inline-flex;
}
.qr-img {
  width: 220px; height: 220px;
  object-fit: contain;
  display: block;
}

/* Polling indicator */
.polling-pill {
  background: rgba(240,255,195,0.08);
  border: 1px solid rgba(240,255,195,0.2);
  border-radius: 2rem;
  padding: 0.3rem 0.9rem;
  font-size: 0.78rem;
  color: rgba(255,255,255,0.55);
}
.polling-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: #f0ffc3;
  animation: blink 1.2s infinite;
  flex-shrink: 0;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.2; }
}

/* MP button */
.btn-mp {
  display: inline-flex; align-items: center;
  padding: 0.5rem 1.25rem;
  background: rgba(0,158,227,0.15);
  border: 1px solid rgba(0,158,227,0.35);
  border-radius: 0.5rem;
  color: #009ee3;
  font-size: 0.85rem; font-weight: 600;
  text-decoration: none;
  transition: background 0.2s;
}
.btn-mp:hover { background: rgba(0,158,227,0.25); color: #009ee3; }

.btn-link-cancel {
  background: none; border: none;
  color: rgba(255,255,255,0.3);
  font-size: 0.8rem;
  cursor: pointer;
  text-decoration: underline;
  transition: color 0.2s;
}
.btn-link-cancel:hover { color: rgba(255,107,107,0.8); }

/* Success / Error icons */
.success-icon-wrap, .error-icon-wrap {
  width: 72px; height: 72px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.success-icon-wrap {
  background: rgba(109,255,170,0.12);
  border: 2px solid rgba(109,255,170,0.3);
}
.error-icon-wrap {
  background: rgba(255,107,107,0.12);
  border: 2px solid rgba(255,107,107,0.3);
}

.btn-reintentar {
  padding: 0.45rem 1.5rem;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.4);
  border-radius: 0.5rem;
  color: #9ccfff; font-weight: 600; font-size: 0.875rem;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-reintentar:hover { background: rgba(104,90,255,0.35); }

/* Transition */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
