<template>
  <div>
    <header class="page-header mb-4">
      <h1 class="page-title">Nueva reserva</h1>
      <p class="page-sub">Selecciona una consola y elige tu horario</p>
    </header>

    <div class="form-grid">
      <!-- Form -->
      <article class="section-card">
        <!-- Step 1: consola -->
        <div class="step mb-4">
          <p class="step-label">1 · Elige la consola</p>
          <div v-if="store.consolas.length === 0 && !loadingConsolas" class="empty-consolas">
            <font-awesome-icon icon="gamepad" class="me-2" style="color: rgba(255,255,255,0.3)" />
            <span>No hay consolas disponibles en este momento</span>
          </div>
          <div v-else class="consolas-grid">
            <button
              v-for="c in store.consolas"
              :key="c.id"
              class="consola-btn"
              :class="{ 'consola-selected': form.consolaId === c.id }"
              @click="form.consolaId = c.id"
            >
              <font-awesome-icon :icon="iconForConsola(c.tipo)" class="consola-ico" />
              <span class="consola-nombre">{{ c.nombre }}</span>
              <span class="consola-tipo">{{ c.tipo }}</span>
            </button>
          </div>
        </div>

        <!-- Step 2: fecha y hora -->
        <div class="step mb-4">
          <p class="step-label">2 · Fecha y hora de inicio</p>
          <div class="d-flex gap-3 flex-wrap">
            <div class="flex-1" style="min-width: 160px">
              <label class="form-label-dark">Fecha</label>
              <input v-model="form.fechaInicio" type="date" class="dark-input" :min="hoy" />
            </div>
            <div class="flex-1" style="min-width: 140px">
              <label class="form-label-dark">Hora</label>
              <input v-model="form.horaInicio" type="time" class="dark-input" />
            </div>
          </div>
        </div>

        <!-- Step 3: duración -->
        <div class="step mb-4">
          <p class="step-label">3 · Duración de la sesión</p>
          <div class="duracion-row">
            <button
              v-for="h in [1, 2, 3, 4]"
              :key="h"
              class="duracion-btn"
              :class="{ 'duracion-selected': form.duracion === h }"
              @click="form.duracion = h"
            >
              {{ h }}h
            </button>
          </div>
        </div>

        <!-- Notas opcionales -->
        <div class="step mb-4">
          <p class="step-label">4 · Notas (opcional)</p>
          <textarea
            v-model="form.notas"
            class="dark-input"
            rows="2"
            placeholder="¿Alguna preferencia o comentario?"
            style="resize: none"
          />
        </div>

        <div class="d-grid">
          <button
            class="btn-confirmar"
            :disabled="!formValido || store.isLoading"
            @click="handleSubmit"
          >
            <span v-if="store.isLoading" class="spinner-border spinner-border-sm me-2" />
            <template v-else>
              <font-awesome-icon icon="plus" class="me-2" />
            </template>
            Confirmar reserva
          </button>
        </div>
      </article>

      <!-- Resumen -->
      <aside class="resumen-card">
        <p class="step-label mb-3">Resumen de tu reserva</p>

        <div class="resumen-row">
          <span class="resumen-key">Consola</span>
          <span class="resumen-val">{{ consolaSeleccionada?.nombre ?? '—' }}</span>
        </div>
        <div class="resumen-row">
          <span class="resumen-key">Fecha</span>
          <span class="resumen-val">{{ form.fechaInicio ? formatFecha(form.fechaInicio) : '—' }}</span>
        </div>
        <div class="resumen-row">
          <span class="resumen-key">Hora</span>
          <span class="resumen-val">{{ form.horaInicio || '—' }}</span>
        </div>
        <div class="resumen-row">
          <span class="resumen-key">Duración</span>
          <span class="resumen-val">{{ form.duracion ? `${form.duracion} hora${form.duracion > 1 ? 's' : ''}` : '—' }}</span>
        </div>

        <div class="resumen-divider" />

        <div class="puntos-ganados">
          <font-awesome-icon icon="tag" style="color: #f0ffc3" />
          <span>Ganarás <strong>{{ puntosGanados }} pts</strong> con esta reserva</span>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import { useClienteStore } from '../store/clienteStore'
import { useRouter } from 'vue-router'

export default {
  name: 'NuevaReserva',
  setup() {
    return { store: useClienteStore(), router: useRouter() }
  },
  data() {
    return {
      loadingConsolas: false,
      form: {
        consolaId: null,
        fechaInicio: '',
        horaInicio: '',
        duracion: 1,
        notas: '',
      },
    }
  },
  computed: {
    hoy() {
      return new Date().toISOString().split('T')[0]
    },
    consolaSeleccionada() {
      return this.store.consolas.find((c) => c.id === this.form.consolaId) ?? null
    },
    puntosGanados() {
      return (this.form.duracion ?? 1) * 10
    },
    formValido() {
      return this.form.consolaId && this.form.fechaInicio && this.form.horaInicio && this.form.duracion
    },
  },
  async mounted() {
    this.loadingConsolas = true
    await this.store.fetchConsolas()
    this.loadingConsolas = false
  },
  methods: {
    formatFecha(fecha) {
      return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', {
        weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
      })
    },
    iconForConsola(tipo) {
      if (tipo === 'xbox') return ['fab', 'xbox']
      if (tipo === 'playstation') return ['fab', 'playstation']
      return 'desktop'
    },
    async handleSubmit() {
      const ok = await this.store.createReserva({
        consolaId: this.form.consolaId,
        fechaInicio: this.form.fechaInicio,
        horaInicio: this.form.horaInicio,
        duracionHoras: this.form.duracion,
        notas: this.form.notas,
      })
      if (ok) this.router.push('/cliente/mis-reservas')
    },
  },
}
</script>

<style scoped>
.page-header { }
.page-title { font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0 0 0.3rem; }
.page-sub { font-size: 0.9rem; color: rgba(255,255,255,0.4); margin: 0; }

.form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}
@media (min-width: 700px) {
  .form-grid { grid-template-columns: 1fr 280px; }
}

.section-card {
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1rem;
  padding: 1.75rem;
}

.step-label {
  font-size: 0.78rem; font-weight: 700;
  letter-spacing: 0.06em; text-transform: uppercase;
  color: rgba(255,255,255,0.4); margin: 0 0 0.85rem;
}

/* Consolas */
.consolas-grid { display: flex; flex-wrap: wrap; gap: 0.65rem; }
.consola-btn {
  display: flex; flex-direction: column; align-items: center; gap: 0.3rem;
  padding: 0.85rem 1.1rem;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.65rem;
  color: rgba(255,255,255,0.6);
  cursor: pointer;
  transition: all 0.2s;
  min-width: 90px;
}
.consola-btn:hover { background: rgba(156,207,255,0.08); border-color: rgba(156,207,255,0.3); color: #fff; }
.consola-selected { background: rgba(156,207,255,0.12) !important; border-color: #9ccfff !important; color: #9ccfff !important; }
.consola-ico { font-size: 1.4rem; }
.consola-nombre { font-size: 0.78rem; font-weight: 600; }
.consola-tipo { font-size: 0.68rem; opacity: 0.6; text-transform: capitalize; }

.empty-consolas {
  display: flex; align-items: center; gap: 0.5rem;
  padding: 1rem 0;
  font-size: 0.875rem; color: rgba(255,255,255,0.35);
}

/* Inputs */
.form-label-dark { display: block; margin-bottom: 0.4rem; font-size: 0.8rem; color: rgba(255,255,255,0.5); }
.dark-input {
  display: block; width: 100%;
  padding: 0.55rem 0.85rem; font-size: 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.5rem; color: #fff; outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.dark-input:focus { border-color: #9ccfff; background: rgba(156,207,255,0.07); box-shadow: 0 0 0 3px rgba(156,207,255,0.12); }
/* Fix date/time native styling */
.dark-input::-webkit-calendar-picker-indicator { filter: invert(0.6); cursor: pointer; }

/* Duración */
.duracion-row { display: flex; gap: 0.6rem; flex-wrap: wrap; }
.duracion-btn {
  padding: 0.5rem 1.2rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.5rem;
  color: rgba(255,255,255,0.6);
  font-weight: 600; font-size: 0.9rem;
  cursor: pointer; transition: all 0.2s;
}
.duracion-btn:hover { background: rgba(156,207,255,0.08); border-color: rgba(156,207,255,0.3); color: #fff; }
.duracion-selected { background: rgba(156,207,255,0.12) !important; border-color: #9ccfff !important; color: #9ccfff !important; }

/* Submit */
.btn-confirmar {
  width: 100%; padding: 0.7rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700;
  border: none; border-radius: 0.6rem;
  font-size: 0.95rem; cursor: pointer;
  transition: opacity 0.2s, box-shadow 0.2s;
  display: flex; align-items: center; justify-content: center;
}
.btn-confirmar:hover:not(:disabled) { opacity: 0.88; box-shadow: 0 4px 20px rgba(156,207,255,0.3); }
.btn-confirmar:disabled { opacity: 0.4; cursor: not-allowed; }

/* Resumen */
.resumen-card {
  background: rgba(156,207,255,0.05);
  border: 1px solid rgba(156,207,255,0.15);
  border-radius: 1rem;
  padding: 1.5rem;
  height: fit-content;
  position: sticky;
  top: 80px;
}
.resumen-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.resumen-row:last-of-type { border-bottom: none; }
.resumen-key { font-size: 0.82rem; color: rgba(255,255,255,0.4); }
.resumen-val { font-size: 0.855rem; font-weight: 600; color: #fff; text-align: right; }
.resumen-divider { border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 0.75rem 0; }
.puntos-ganados {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.82rem; color: rgba(255,255,255,0.55);
}
.puntos-ganados strong { color: #f0ffc3; }

.flex-1 { flex: 1; }
</style>
