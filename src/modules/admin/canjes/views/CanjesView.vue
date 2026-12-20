<template>
  <div class="canjes-page d-flex flex-column gap-4">

    <!-- Header -->
    <header>
      <h1 class="page-title d-flex align-items-center gap-3">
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
            <font-awesome-icon icon="qrcode" style="font-size: 3rem; color: var(--nx-text)" />
          </div>
          <p class="mb-0" style="color: var(--nx-text-2); font-size: 0.875rem">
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
        <div class="spinner-border mb-3" style="color: var(--nx-text); width: 2.5rem; height: 2.5rem" />
        <p style="color: var(--nx-muted)">Verificando código…</p>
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
          <p class="info-value" style="color: var(--nx-text)">{{ canje.puntosUsados }} pts</p>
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
          <font-awesome-icon icon="check" style="font-size: 2rem; color: var(--nx-ok)" />
        </div>
        <h2 class="fw-semibold mb-1" style="color: var(--nx-ok)">Entrega confirmada</h2>
        <p style="color: var(--nx-text-2); font-size: 0.875rem">
          El canje fue registrado correctamente
        </p>
        <button class="btn-confirmar mt-4 px-5" @click="resetear">
          Nuevo canje
        </button>
      </div>

      <!-- YA CANJEADO (400) -->
      <div v-else-if="estado === 'yaCanjeado'" class="text-center py-3">
        <div class="result-icon result-warn mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: var(--nx-text)" />
        </div>
        <h2 class="fw-semibold mb-1" style="color: var(--nx-text)">Ya fue canjeado</h2>
        <p style="color: var(--nx-muted); font-size: 0.875rem">
          {{ canje?.canjeadoEn ? `Canjeado el ${formatFecha(canje.canjeadoEn)}` : 'Este código ya fue utilizado' }}
        </p>
        <button class="btn-cancelar mt-4 px-5" @click="resetear">
          Intentar con otro código
        </button>
      </div>

      <!-- NO ENCONTRADO (404) -->
      <div v-else-if="estado === 'noEncontrado'" class="text-center py-3">
        <div class="result-icon result-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: var(--nx-danger)" />
        </div>
        <h2 class="fw-semibold mb-1" style="color: var(--nx-danger)">Código no válido</h2>
        <p style="color: var(--nx-muted); font-size: 0.875rem">
          No se encontró ningún canje con ese código
        </p>
        <button class="btn-cancelar mt-4 px-5" @click="resetear">
          Intentar de nuevo
        </button>
      </div>

      <!-- ERROR GENÉRICO -->
      <div v-else-if="estado === 'error'" class="text-center py-3">
        <div class="result-icon result-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 2rem; color: var(--nx-danger)" />
        </div>
        <h2 class="fw-semibold mb-1" style="color: var(--nx-danger)">Ocurrió un error</h2>
        <p style="color: var(--nx-muted); font-size: 0.875rem">{{ mensajeError }}</p>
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
  font-weight: 600;
  color: var(--nx-text);
  margin: 0 0 0.3rem;
}
.page-sub {
  font-size: 0.875rem;
  color: var(--nx-muted);
  margin: 0;
}

.canje-card {
  width: 100%;
  max-width: 480px;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1.25rem;
  padding: 2rem;
}

.qr-placeholder {
  width: 100px; height: 100px;
  background: var(--nx-raised);
  border: 2px dashed var(--nx-line);
  border-radius: 1rem;
  display: flex; align-items: center; justify-content: center;
}

.codigo-input {
  background: var(--nx-raised);
  border: 1.5px solid var(--nx-line);
  border-radius: 0.75rem;
  padding: 0.75rem 1rem;
  color: var(--nx-text);
  font-size: 1.1rem;
  font-weight: 600;
 
  transition: border-color 0.2s;
  
}
.codigo-input::placeholder { color: var(--nx-muted); font-weight: 400; }
.codigo-input:focus { border-color: var(--nx-control-line); }

.btn-buscar {
  background: var(--nx-accent);
  border: none;
  border-radius: 0.75rem;
  color: var(--nx-text);
  font-weight: 600;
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
  font-weight: 600;
}
.status-pending {
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  color: var(--nx-text);
}
.status-dot {
  width: 7px; height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot-pending { background: var(--nx-raised); }
@keyframes blink { 0%,100% { opacity:1 } 50% { opacity:0.2 } }

/* Info box */
.info-box {
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.75rem;
  padding: 1rem;
}
.info-label { font-size: 0.75rem; color: var(--nx-muted); margin: 0 0 0.25rem; }
.info-value { font-size: 2rem; font-weight: 600; margin: 0; }

/* Section label */
.section-label { font-size: 0.75rem; font-weight: 600; color: var(--nx-muted); }

/* Producto row */
.producto-row {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.625rem;
}
.producto-qty {
  min-width: 36px; height: 36px;
  background: var(--nx-raised);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 600; color: var(--nx-text);
}
.producto-nombre { font-size: 0.9rem; font-weight: 600; color: var(--nx-text); }

/* Buttons */
.btn-confirmar {
  background: var(--nx-accent);
  border: none;
  border-radius: 0.75rem;
  color: var(--nx-text);
  font-weight: 600;
  font-size: 0.875rem;
  padding: 0.75rem 1.25rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s;
}
.btn-confirmar:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-confirmar:not(:disabled):hover { opacity: 0.85; }

.btn-cancelar {
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.75rem;
  color: var(--nx-text-2);
  font-weight: 600;
  font-size: 0.875rem;
  padding: 0.75rem 1.25rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-cancelar:hover { background: var(--nx-raised); color: var(--nx-text); }

/* Result icons */
.result-icon {
  width: 80px; height: 80px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.result-success { background: var(--nx-ok-soft); border: 2px solid var(--nx-ok-line); }
.result-warn    { background: var(--nx-raised); border: 2px solid var(--nx-line); }
.result-error   { background: var(--nx-danger-soft); border: 2px solid var(--nx-danger-line); }
</style>
