<template>
  <div class="canjes-page d-flex flex-column gap-4">

    <!-- Header -->
    <header>
      <h1 class="page-title d-flex align-items-center gap-3">
        <div class="page-icon">
          <font-awesome-icon icon="qrcode" />
        </div>
        Canjear puntos
      </h1>
      <p class="page-sub">Escanea o ingresa el código del cliente para confirmar la entrega</p>
    </header>

    <!-- Card central -->
    <div class="canje-card mx-auto">

      <!-- IDLE: input de código -->
      <div v-if="estado === 'idle'" class="d-flex flex-column gap-4">
        <div class="text-center">
          <div class="qr-placeholder mx-auto mb-3">
            <font-awesome-icon icon="qrcode" style="font-size: 3rem; color: rgba(104,90,255,0.3)" />
          </div>
          <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.875rem">
            Ingresa el código de 8 caracteres o pega el token del QR
          </p>
        </div>

        <div class="d-flex gap-2">
          <input
            v-model="codigo"
            class="codigo-input flex-grow-1"
            placeholder="Ej: K7MNP2XQ"
            maxlength="64"
            @keyup.enter="buscar"
            @input="codigo = codigo.toUpperCase()"
          />
          <button class="btn-buscar" :disabled="!codigo.trim()" @click="buscar">
            <font-awesome-icon icon="magnifying-glass" />
            Buscar
          </button>
        </div>
      </div>

      <!-- CARGANDO -->
      <div v-else-if="estado === 'cargando'" class="text-center py-5">
        <div class="spinner-border mb-3" style="color: #685aff; width: 2.5rem; height: 2.5rem" />
        <p style="color: rgba(255,255,255,0.4)">Verificando código…</p>
      </div>

      <!-- LISTO: mostrar qué entregar -->
      <div v-else-if="estado === 'listo'" class="d-flex flex-column gap-4">
        <!-- Badge pendiente -->
        <div class="status-pill status-pending mx-auto">
          <span class="status-dot dot-pending" />
          Pendiente de entrega
        </div>

        <!-- Puntos usados -->
        <div class="info-box text-center">
          <p class="info-label">Puntos descontados</p>
          <p class="info-value" style="color: #f0ffc3">{{ canje.puntosUsados }} pts</p>
        </div>

        <!-- Productos a entregar -->
        <div>
          <p class="section-label mb-2">Entregar al cliente</p>
          <div class="d-flex flex-column gap-2">
            <div
              v-for="(d, i) in canje.detalles"
              :key="i"
              class="producto-row"
            >
              <div class="producto-qty">x{{ d.cantidad }}</div>
              <span class="producto-nombre">{{ d.producto?.nombre ?? '—' }}</span>
            </div>
          </div>
        </div>

        <!-- Acciones -->
        <div class="d-flex gap-3">
          <button class="btn-cancelar flex-grow-1" @click="resetear">
            Cancelar
          </button>
          <button class="btn-confirmar flex-grow-1" :disabled="confirmando" @click="confirmar">
            <span v-if="confirmando" class="spinner-border spinner-border-sm me-2" />
            <font-awesome-icon v-else icon="check" class="me-2" />
            Confirmar entrega
          </button>
        </div>
      </div>

      <!-- CANJEADO EXITOSO -->
      <div v-else-if="estado === 'canjeado'" class="text-center py-3">
        <div class="result-icon result-success mx-auto mb-3">
          <font-awesome-icon icon="check" style="font-size: 2rem; color: #6dffaa" />
        </div>
        <h2 class="fw-black mb-1" style="color: #6dffaa">¡Entrega confirmada!</h2>
        <p style="color: rgba(255,255,255,0.45); font-size: 0.875rem">
          El canje fue registrado correctamente
        </p>
        <button class="btn-confirmar mt-4 px-5" @click="resetear">
          Nuevo canje
        </button>
      </div>

      <!-- YA CANJEADO (400) -->
      <div v-else-if="estado === 'yaCanjeado'" class="text-center py-3">
        <div class="result-icon result-warn mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: #f0ffc3" />
        </div>
        <h2 class="fw-bold mb-1" style="color: #f0ffc3">Ya fue canjeado</h2>
        <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">
          {{ canje?.canjeadoEn ? `Canjeado el ${formatFecha(canje.canjeadoEn)}` : 'Este código ya fue utilizado' }}
        </p>
        <button class="btn-cancelar mt-4 px-5" @click="resetear">
          Intentar con otro código
        </button>
      </div>

      <!-- NO ENCONTRADO (404) -->
      <div v-else-if="estado === 'noEncontrado'" class="text-center py-3">
        <div class="result-icon result-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: #ff6b6b" />
        </div>
        <h2 class="fw-bold mb-1" style="color: #ff6b6b">Código no válido</h2>
        <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">
          No se encontró ningún canje con ese código
        </p>
        <button class="btn-cancelar mt-4 px-5" @click="resetear">
          Intentar de nuevo
        </button>
      </div>

      <!-- ERROR GENÉRICO -->
      <div v-else-if="estado === 'error'" class="text-center py-3">
        <div class="result-icon result-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: #ff6b6b" />
        </div>
        <h2 class="fw-bold mb-1" style="color: #ff6b6b">Ocurrió un error</h2>
        <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">{{ mensajeError }}</p>
        <button class="btn-cancelar mt-4 px-5" @click="resetear">
          Reintentar
        </button>
      </div>

    </div>
  </div>
</template>

<script>
import api from '@/service/api.js'

export default {
  name: 'CanjesView',

  data() {
    return {
      estado: 'idle',
      codigo: '',
      canje: null,
      confirmando: false,
      mensajeError: '',
    }
  },

  methods: {
    async buscar() {
      const token = this.codigo.trim()
      if (!token) return
      this.estado = 'cargando'
      try {
        const { data } = await api.get(`ventas/canje/${token}`)
        this.canje = data
        this.estado = data.canjeado ? 'yaCanjeado' : 'listo'
      } catch (err) {
        if (err.response?.status === 404) {
          this.estado = 'noEncontrado'
        } else {
          this.mensajeError = err.response?.data?.message ?? 'Error al verificar el código'
          this.estado = 'error'
        }
      }
    },

    async confirmar() {
      const token = this.codigo.trim()
      this.confirmando = true
      try {
        const { data } = await api.post(`ventas/canje/${token}`)
        this.canje = data
        this.estado = 'canjeado'
      } catch (err) {
        if (err.response?.status === 400) {
          this.canje = err.response?.data ?? {}
          this.estado = 'yaCanjeado'
        } else if (err.response?.status === 404) {
          this.estado = 'noEncontrado'
        } else {
          this.mensajeError = err.response?.data?.message ?? 'No se pudo confirmar el canje'
          this.estado = 'error'
        }
      } finally {
        this.confirmando = false
      }
    },

    resetear() {
      this.estado = 'idle'
      this.codigo = ''
      this.canje = null
      this.mensajeError = ''
    },

    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    },
  },
}
</script>

<style scoped>
.page-title {
  font-size: 1.5rem;
  font-weight: 900;
  color: #fff;
  margin: 0 0 0.3rem;
}
.page-sub {
  font-size: 0.875rem;
  color: rgba(255,255,255,0.4);
  margin: 0;
}
.page-icon {
  width: 44px; height: 44px;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.35);
  border-radius: 0.75rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff; font-size: 1.1rem;
  flex-shrink: 0;
}

.canje-card {
  width: 100%;
  max-width: 480px;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 1.25rem;
  padding: 2rem;
}

.qr-placeholder {
  width: 100px; height: 100px;
  background: rgba(104,90,255,0.06);
  border: 2px dashed rgba(104,90,255,0.2);
  border-radius: 1rem;
  display: flex; align-items: center; justify-content: center;
}

.codigo-input {
  background: rgba(255,255,255,0.05);
  border: 1.5px solid rgba(104,90,255,0.3);
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  color: #fff;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  outline: none;
  transition: border-color 0.2s;
  text-transform: uppercase;
}
.codigo-input::placeholder { color: rgba(255,255,255,0.2); font-weight: 400; letter-spacing: 0; }
.codigo-input:focus { border-color: #685aff; }

.btn-buscar {
  background: #685aff;
  border: none;
  border-radius: 0.75rem;
  color: #fff;
  font-weight: 700;
  font-size: 0.875rem;
  padding: 0 1.25rem;
  display: flex; align-items: center; gap: 0.5rem;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.2s;
}
.btn-buscar:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-buscar:not(:disabled):hover { opacity: 0.85; }

/* Status pill */
.status-pill {
  display: inline-flex; align-items: center; gap: 0.5rem;
  padding: 0.35rem 1rem;
  border-radius: 2rem;
  font-size: 0.8rem;
  font-weight: 700;
}
.status-pending {
  background: rgba(240,255,195,0.1);
  border: 1px solid rgba(240,255,195,0.25);
  color: #f0ffc3;
}
.status-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot-pending { background: #f0ffc3; animation: blink 1.2s infinite; }
@keyframes blink { 0%,100% { opacity:1 } 50% { opacity:0.2 } }

/* Info box */
.info-box {
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.75rem;
  padding: 1rem;
}
.info-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; color: rgba(255,255,255,0.35); margin: 0 0 0.25rem; }
.info-value { font-size: 2rem; font-weight: 900; margin: 0; }

/* Section label */
.section-label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: rgba(255,255,255,0.4); }

/* Producto row */
.producto-row {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.625rem;
}
.producto-qty {
  min-width: 36px; height: 36px;
  background: rgba(104,90,255,0.2);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 800; color: #9ccfff;
}
.producto-nombre { font-size: 0.9rem; font-weight: 700; color: #fff; }

/* Buttons */
.btn-confirmar {
  background: #685aff;
  border: none;
  border-radius: 0.75rem;
  color: #fff;
  font-weight: 700;
  font-size: 0.875rem;
  padding: 0.75rem 1.25rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-confirmar:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-confirmar:not(:disabled):hover { opacity: 0.85; }

.btn-cancelar {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.75rem;
  color: rgba(255,255,255,0.5);
  font-weight: 600;
  font-size: 0.875rem;
  padding: 0.75rem 1.25rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-cancelar:hover { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.7); }

/* Result icons */
.result-icon {
  width: 80px; height: 80px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.result-success { background: rgba(109,255,170,0.1); border: 2px solid rgba(109,255,170,0.25); }
.result-warn    { background: rgba(240,255,195,0.1); border: 2px solid rgba(240,255,195,0.25); }
.result-error   { background: rgba(255,107,107,0.1); border: 2px solid rgba(255,107,107,0.25); }
</style>
