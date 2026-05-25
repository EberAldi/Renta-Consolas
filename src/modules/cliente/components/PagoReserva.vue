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
          <header class="pago-header px-4 py-3 d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-3">
              <div class="pago-icon-wrap">
                <font-awesome-icon icon="credit-card" />
              </div>
              <div>
                <p class="mb-0 fw-bold" style="color: #fff; font-size: 0.95rem">Pagar reservación</p>
                <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.78rem">
                  Total: <span style="color: #f0ffc3; font-weight: 700">${{ total }} MXN</span>
                </p>
              </div>
            </div>
            <button class="btn-cerrar" :disabled="procesando" @click="cerrar">✕</button>
          </header>

          <!-- CARGANDO SDK -->
          <div v-if="estado === 'cargando'" class="p-5 text-center">
            <div class="spinner-border mb-3" style="color: #685aff; width: 2rem; height: 2rem;" />
            <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">Cargando formulario de pago…</p>
          </div>

          <!-- ERROR INIT -->
          <div v-else-if="estado === 'error-init'" class="p-4 text-center">
            <div class="result-icon error-icon mx-auto mb-3">
              <font-awesome-icon icon="times" />
            </div>
            <p class="fw-bold mb-1" style="color: #ff6b6b">No se pudo cargar el formulario</p>
            <p class="mb-3" style="color: rgba(255,255,255,0.4); font-size: 0.85rem">{{ mensajeError }}</p>
            <button class="btn-reintentar" @click="iniciarMP">Reintentar</button>
          </div>

          <!-- PAGADO -->
          <div v-else-if="estado === 'pagado'" class="p-5 text-center">
            <div class="result-icon success-icon mx-auto mb-3">
              <font-awesome-icon icon="check" />
            </div>
            <p class="fw-black mb-1" style="color: #6dffaa; font-size: 1.1rem">¡Pago exitoso!</p>
            <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">Tu reservación ha sido confirmada</p>
          </div>

          <!-- FORMULARIO (siempre en DOM para que MP inyecte iframes) -->
          <div
            v-show="estado === 'form' || estado === 'procesando'"
            class="p-4 overflow-auto"
          >
            <form id="mp-card-form" @submit.prevent>

              <!-- Número de tarjeta -->
              <div class="campo-grupo mb-3">
                <label class="campo-label">Número de tarjeta</label>
                <div id="mp-cardNumber" class="mp-iframe-field" />
              </div>

              <!-- Vencimiento + CVV -->
              <div class="d-flex gap-3 mb-3">
                <div class="campo-grupo flex-1">
                  <label class="campo-label">Vencimiento</label>
                  <div id="mp-expirationDate" class="mp-iframe-field" />
                </div>
                <div class="campo-grupo flex-1">
                  <label class="campo-label">CVV</label>
                  <div id="mp-securityCode" class="mp-iframe-field" />
                </div>
              </div>

              <!-- Titular -->
              <div class="campo-grupo mb-3">
                <label class="campo-label">Nombre del titular</label>
                <input
                  id="mp-cardholderName"
                  type="text"
                  class="mp-input"
                  placeholder="Como aparece en la tarjeta"
                  autocomplete="cc-name"
                />
              </div>

              <!-- Identificación -->
              <div class="d-flex gap-3 mb-4">
                <div class="campo-grupo" style="width: 130px; flex-shrink: 0">
                  <label class="campo-label">Tipo ID</label>
                  <select id="mp-identificationType" class="mp-input" />
                </div>
                <div class="campo-grupo flex-1">
                  <label class="campo-label">RFC / CURP</label>
                  <input
                    id="mp-identificationNumber"
                    type="text"
                    class="mp-input"
                    placeholder="RFC o CURP"
                    autocomplete="off"
                  />
                </div>
              </div>

              <!-- Campos ocultos requeridos por el SDK -->
              <input id="mp-cardholderEmail" type="hidden" :value="store.user?.email ?? 'cliente@kairo.com'" />
              <select id="mp-installments"   style="display:none" />
              <select id="mp-issuer"         style="display:none" />

              <!-- Botón pagar -->
              <button
                id="mp-submit"
                type="submit"
                class="btn-pagar w-100"
                :disabled="procesando || cargandoRecurso"
              >
                <span v-if="procesando" class="spinner-border spinner-border-sm me-2" />
                <template v-else>
                  <font-awesome-icon icon="lock" class="me-2" />
                  Pagar ${{ total }} MXN
                </template>
              </button>

              <p class="text-center mt-3 mb-0" style="font-size: 0.72rem; color: rgba(255,255,255,0.25)">
                <font-awesome-icon icon="lock" class="me-1" />
                Pago seguro procesado por Mercado Pago
              </p>

            </form>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { useClienteStore } from '../store/clienteStore'
import api from '@/service/api.js'
import Swal from 'sweetalert2'

const SWAL_DARK = { background: '#12122a', color: '#fff', confirmButtonColor: '#685aff' }
const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY

export default {
  name: 'PagoReserva',

  props: {
    modelValue:    { type: Boolean, default: false },
    reservacionId: { type: [Number, String], required: true },
    total:         { type: [Number, String], required: true },
  },

  emits: ['update:modelValue', 'pagado'],

  setup() {
    return { store: useClienteStore() }
  },

  data() {
    return {
      estado: 'cargando',   // cargando | form | procesando | pagado | error-init
      procesando: false,
      cargandoRecurso: false,
      mensajeError: '',
      _cardForm: null,
    }
  },

  watch: {
    modelValue(val) {
      if (val) {
        this.estado = 'cargando'
        this.procesando = false
        this.cargandoRecurso = false
        this.$nextTick(() => this.iniciarMP())
      } else {
        this._destruir()
      }
    },
  },

  beforeUnmount() {
    this._destruir()
  },

  methods: {

    cerrar() {
      if (this.procesando) return
      this._destruir()
      this.$emit('update:modelValue', false)
      // reset state para próxima apertura
      setTimeout(() => { this.estado = 'cargando' }, 300)
    },

    _tituloRechazo(detail) {
      const map = {
        cc_rejected_insufficient_amount: 'Fondos insuficientes',
        cc_rejected_bad_filled_security_code: 'CVV inválido',
        cc_rejected_bad_filled_date: 'Fecha de vencimiento incorrecta',
        cc_rejected_bad_filled_other: 'Datos incorrectos',
        cc_rejected_call_for_authorize: 'Requiere autorización',
        cc_rejected_other_reason: 'Pago rechazado',
        pending_contingency: 'Pago pendiente',
      }
      return map[detail] ?? 'Pago rechazado'
    },

    _mensajeRechazo(detail) {
      const map = {
        cc_rejected_insufficient_amount: 'Tu tarjeta no tiene saldo suficiente para realizar este pago.',
        cc_rejected_bad_filled_security_code: 'El código de seguridad (CVV) ingresado es incorrecto.',
        cc_rejected_bad_filled_date: 'La fecha de vencimiento es incorrecta. Verifica los datos.',
        cc_rejected_bad_filled_other: 'Revisa los datos de tu tarjeta e intenta nuevamente.',
        cc_rejected_call_for_authorize: 'Llama a tu banco para autorizar el pago e intenta de nuevo.',
        cc_rejected_other_reason: 'Tu banco rechazó el pago. Intenta con otra tarjeta.',
        pending_contingency: 'El pago está en proceso. Te notificaremos cuando se confirme.',
      }
      return map[detail] ?? null
    },

    _destruir() {
      if (this._cardForm) {
        try { this._cardForm.unmount() } catch { /* puede fallar si ya fue desmontado */ }
        this._cardForm = null
      }
    },

    // ── Carga del SDK ────────────────────────────────────

    _cargarSDK() {
      return new Promise((resolve, reject) => {
        if (window.MercadoPago) { resolve(); return }
        if (document.getElementById('mp-sdk-script')) {
          // ya está cargando, esperar
          const wait = setInterval(() => {
            if (window.MercadoPago) { clearInterval(wait); resolve() }
          }, 100)
          return
        }
        const script = document.createElement('script')
        script.id  = 'mp-sdk-script'
        script.src = 'https://sdk.mercadopago.com/js/v2'
        script.onload  = resolve
        script.onerror = () => reject(new Error('No se pudo cargar el SDK de Mercado Pago'))
        document.head.appendChild(script)
      })
    },

    async iniciarMP() {
      try {
        await this._cargarSDK()
        this._inicializarCardForm()
      } catch (e) {
        this.mensajeError = e.message
        this.estado = 'error-init'
      }
    },

    // ── Cardform ─────────────────────────────────────────

    _inicializarCardForm() {
      this._destruir()

      const mp = new window.MercadoPago(MP_PUBLIC_KEY, { locale: 'es-MX' })

      this._cardForm = mp.cardForm({
        amount: String(this.total),
        iframe: true,
        form: {
          id: 'mp-card-form',
          cardNumber: {
            id: 'mp-cardNumber',
            placeholder: '0000 0000 0000 0000',
          },
          expirationDate: {
            id: 'mp-expirationDate',
            placeholder: 'MM/YY',
          },
          securityCode: {
            id: 'mp-securityCode',
            placeholder: 'CVV',
          },
          cardholderName: {
            id: 'mp-cardholderName',
            placeholder: 'Titular de la tarjeta',
          },
          issuer: { id: 'mp-issuer' },
          installments: { id: 'mp-installments' },
          cardholderEmail: {
            id: 'mp-cardholderEmail',
            placeholder: this.store.user?.email ?? 'correo@ejemplo.com',
          },
          identificationType:   { id: 'mp-identificationType' },
          identificationNumber: { id: 'mp-identificationNumber', placeholder: 'RFC o CURP' },
        },

        callbacks: {
          onFormMounted: (error) => {
            if (error) {
              console.error('[MP] onFormMounted error:', error)
              this.mensajeError = 'Error al montar el formulario de pago'
              this.estado = 'error-init'
              return
            }
            this.estado = 'form'
          },

          onSubmit: (event) => {
            event.preventDefault()
            this._procesarPago()
          },

          onFetchingResource: (_resource, loading) => {
            this.cargandoRecurso = loading
          },
        },
      })
    },

    // ── Procesar pago ─────────────────────────────────────

    async _procesarPago() {
      try {
        this.procesando = true
        this.estado = 'procesando'

        const {
          token,
          installments,
          paymentMethodId,
          issuerId,
          cardholderEmail,
          identificationType,
          identificationNumber,
          amount,
        } = this._cardForm.getCardFormData()

        const { data } = await api.post(`pagos/reservaciones/${this.reservacionId}/tarjeta`, {
          token,
          installments:        Number(installments),
          paymentMethodId,
          issuerId,
          cardholderEmail,
          identificationType,
          identificationNumber,
          amount:              Number(amount),
        })

        const mpStatus = data.status ?? data.mpStatus ?? ''

        if (mpStatus === 'approved') {
          this.estado = 'pagado'
          this.$emit('pagado')
          setTimeout(() => this.cerrar(), 2200)

        } else if (mpStatus === 'pending' || mpStatus === 'in_process') {
          this.estado = 'form'
          Swal.fire({
            icon: 'info',
            title: 'Pago pendiente',
            text: 'Tu pago está siendo procesado. Te notificaremos cuando se confirme.',
            ...SWAL_DARK,
          })

        } else {
          this.estado = 'form'
          const detail = data.status_detail ?? ''
          Swal.fire({
            icon: 'error',
            title: this._tituloRechazo(detail),
            text:  this._mensajeRechazo(detail) ?? data.message ?? 'No se pudo procesar el pago.',
            ...SWAL_DARK,
          })
        }

      } catch (e) {
        this.estado = 'form'
        const detail = e?.response?.data?.status_detail ?? e?.response?.data?.cause?.[0]?.code ?? ''
        Swal.fire({
          icon: 'error',
          title: this._tituloRechazo(detail),
          text:  this._mensajeRechazo(detail) ?? e?.response?.data?.message ?? 'No se pudo procesar el pago.',
          ...SWAL_DARK,
        })
      } finally {
        this.procesando = false
      }
    },
  },
}
</script>

<style scoped>
/* Backdrop */
.pago-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.65);
  z-index: 1060;
  backdrop-filter: blur(6px);
}

/* Box */
.pago-box {
  width: 100%;
  max-width: 460px;
  max-height: 92vh;
  background: #0d0d1a;
  border: 1px solid rgba(104,90,255,0.3);
}

/* Header */
.pago-header {
  background: rgba(104,90,255,0.08);
  border-bottom: 1px solid rgba(104,90,255,0.2);
  flex-shrink: 0;
}
.pago-icon-wrap {
  width: 36px; height: 36px;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff;
}
.btn-cerrar {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.4rem;
  color: rgba(255,255,255,0.45);
  padding: 0.2rem 0.55rem; font-size: 0.85rem;
  cursor: pointer; transition: all 0.2s;
}
.btn-cerrar:hover:not(:disabled) { background: rgba(255,107,107,0.2); color: #ff6b6b; border-color: rgba(255,107,107,0.3); }
.btn-cerrar:disabled { opacity: 0.4; cursor: not-allowed; }

/* Campos */
.campo-grupo { display: flex; flex-direction: column; }
.campo-label {
  font-size: 0.75rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.05em;
  color: rgba(255,255,255,0.4);
  margin-bottom: 0.4rem;
}

/* Iframes de MP */
.mp-iframe-field {
  height: 42px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 0.5rem;
  padding: 0 0.75rem;
  transition: border-color 0.2s;
  /* MP inyecta un iframe adentro — no podemos estilizar el interior */
}
.mp-iframe-field:focus-within {
  border-color: #685aff;
  box-shadow: 0 0 0 3px rgba(104,90,255,0.15);
}

/* Inputs nativos */
.mp-input {
  display: block; width: 100%;
  height: 42px;
  padding: 0 0.75rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 0.5rem;
  color: #fff; font-size: 0.875rem;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.mp-input::placeholder { color: rgba(255,255,255,0.25); }
.mp-input:focus {
  border-color: #685aff;
  background: rgba(104,90,255,0.08);
  box-shadow: 0 0 0 3px rgba(104,90,255,0.15);
}
select.mp-input { color: rgba(255,255,255,0.7); }
select.mp-input option { background: #1a1a2e; color: #fff; }

.flex-1 { flex: 1; min-width: 0; }

/* Botón pagar */
.btn-pagar {
  padding: 0.75rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700; font-size: 0.95rem;
  border: none; border-radius: 0.5rem;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.btn-pagar:hover:not(:disabled) {
  opacity: 0.9;
  box-shadow: 0 4px 20px rgba(104,90,255,0.35);
}
.btn-pagar:disabled { opacity: 0.45; cursor: not-allowed; }

/* Resultado */
.result-icon {
  width: 72px; height: 72px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.8rem;
}
.success-icon { background: rgba(109,255,170,0.1); border: 2px solid rgba(109,255,170,0.3); color: #6dffaa; }
.error-icon   { background: rgba(255,107,107,0.1); border: 2px solid rgba(255,107,107,0.3); color: #ff6b6b; }

.btn-reintentar {
  padding: 0.45rem 1.5rem;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.4);
  border-radius: 0.5rem;
  color: #9ccfff; font-weight: 600;
  cursor: pointer; transition: background 0.2s;
}
.btn-reintentar:hover { background: rgba(104,90,255,0.35); }

/* Transition */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
