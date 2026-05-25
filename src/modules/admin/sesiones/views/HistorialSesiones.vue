<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="history" class="text-white small" />
          </div>
          Historial de Sesiones
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Registro completo de todas las sesiones</p>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <button
          v-for="f in filtros" :key="f.value"
          class="btn btn-sm fw-semibold rounded-3"
          :style="filtroActivo === f.value
            ? { backgroundColor: f.color, borderColor: f.color, color: '#0d0d1a' }
            : { background: 'rgba(255,255,255,0.05)', borderColor: f.color, color: f.color }"
          @click="filtroActivo = f.value"
        >
          {{ f.label }}
        </button>
        <button
          class="btn btn-sm fw-bold d-flex align-items-center gap-2"
          style="background: rgba(104,90,255,0.15); color: #685aff; border: 1px solid rgba(104,90,255,0.3)"
          @click="store.fetchHistorial()"
        >
          <font-awesome-icon icon="history" />
          Actualizar
        </button>
      </div>
    </header>

    <!-- Stats -->
    <div class="row g-3">
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Total</p>
          <p class="stat-value" style="color: #685aff">{{ store.historial.length }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Activas</p>
          <p class="stat-value" style="color: #6dffaa">{{ contar('activa') }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Finalizadas</p>
          <p class="stat-value" style="color: #9ccfff">{{ contar('finalizada') }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Ingresos</p>
          <p class="stat-value" style="color: #f0ffc3">${{ ingresosTotales }}</p>
        </div>
      </div>
    </div>

    <!-- Table -->
    <section class="tabla-section">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th class="th-cell">#</th>
              <th class="th-cell">Consola</th>
              <th class="th-cell">Juego</th>
              <th class="th-cell d-none d-md-table-cell">Empleado</th>
              <th class="th-cell">Inicio</th>
              <th class="th-cell">Duración</th>
              <th class="th-cell">Monto</th>
              <th class="th-cell">Estado</th>
            </tr>
          </thead>

          <tbody v-if="store.loadingHistorial">
            <tr v-for="n in 7" :key="n">
              <td colspan="8" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="s in sesionesFiltered" :key="s.id" class="tabla-row">
              <td class="td-cell font-monospace td-muted" style="font-size: 0.75rem">
                #{{ s.id }}
              </td>
              <td class="td-cell">
                <p class="fw-semibold small mb-0 td-primary">{{ s.consola?.nombre ?? '—' }}</p>
                <p class="mb-0 td-muted" style="font-size: 0.7rem">{{ s.consola?.tipo ?? '' }}</p>
              </td>
              <td class="td-cell">
                <span v-if="s.juego" class="juego-pill">
                  <font-awesome-icon icon="compact-disc" style="font-size: 0.65rem" />
                  {{ s.juego.nombre }}
                </span>
                <span v-else class="td-muted" style="font-size: 0.8rem">Sin juego</span>
              </td>
              <td class="td-cell td-secondary d-none d-md-table-cell" style="font-size: 0.85rem">
                {{ s.empleado?.name ?? s.empleadoId ?? '—' }}
              </td>
              <td class="td-cell td-secondary" style="font-size: 0.83rem">
                {{ formatFecha(s.inicio) }}
              </td>
              <td class="td-cell">
                <span class="duracion-pill">{{ s.duracionHoras ?? '—' }}h</span>
              </td>
              <td class="td-cell fw-black" style="color: #685aff">
                ${{ calcMonto(s) }}
              </td>
              <td class="td-cell">
                <span class="badge fw-semibold px-3 py-2" :style="badgeEstado(s.estado)">
                  {{ estadoLabel(s.estado) }}
                </span>
              </td>
            </tr>

            <tr v-if="sesionesFiltered.length === 0">
              <td colspan="8">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <font-awesome-icon icon="history" />
                  </div>
                  <p class="empty-title">Sin sesiones</p>
                  <p class="empty-sub">
                    {{ filtroActivo !== 'todas' ? `No hay sesiones con estado "${filtroActivo}"` : 'Aún no se han registrado sesiones' }}
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useSesionesStore } from '../../consoles/stores/sesionesStore'

export default {
  name: 'HistorialSesiones',
  setup() {
    const store = useSesionesStore()
    onMounted(() => store.fetchHistorial())
    return { store }
  },
  data() {
    return {
      filtroActivo: 'todas',
      filtros: [
        { label: 'Todas',    value: 'todas',   color: '#685aff' },
        { label: 'Activas',  value: 'activa',  color: '#6dffaa' },
        { label: 'Cerradas', value: 'cerrada', color: '#9ccfff' },
      ],
    }
  },
  computed: {
    sesionesFiltered() {
      if (this.filtroActivo === 'todas') return this.store.historial
      return this.store.historial.filter((s) => s.estado === this.filtroActivo)
    },
    ingresosTotales() {
      return this.store.historial
        .reduce((acc, s) => acc + Number(s.costoConsola ?? 0), 0)
        .toFixed(2)
    },
  },
  methods: {
    contar(estado) {
      return this.store.historial.filter((s) => s.estado === estado).length
    },
    calcMonto(s) {
      return Number(s.costoConsola ?? 0).toFixed(2)
    },
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    },
    estadoLabel(estado) {
      return { activa: 'Activa', cerrada: 'Cerrada', cancelada: 'Cancelada' }[estado] ?? (estado ?? '—')
    },
    badgeEstado(estado) {
      const map = {
        activa:    { background: 'rgba(109,255,170,0.12)', color: '#6dffaa', border: '1px solid rgba(109,255,170,0.25)' },
        cerrada:   { background: 'rgba(156,207,255,0.12)', color: '#9ccfff', border: '1px solid rgba(156,207,255,0.25)' },
        cancelada: { background: 'rgba(255,107,107,0.12)', color: '#ff6b6b', border: '1px solid rgba(255,107,107,0.25)' },
      }
      return map[estado] ?? { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }
    },
  },
}
</script>

<style scoped>
.stat-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem;
  padding: 1.25rem 1.5rem;
}
.stat-label {
  font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.05em; color: rgba(255,255,255,0.4); margin: 0 0 0.4rem;
}
.stat-value { font-size: 1.75rem; font-weight: 900; margin: 0; line-height: 1; }

/* Table container */
.tabla-section {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: #fff;
  --bs-table-border-color: rgba(255,255,255,0.05);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: #fff;
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.07em;
  color: rgba(255,255,255,0.55);
  background: rgba(104,90,255,0.08) !important;
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell { padding: 0.9rem 1rem; border-color: rgba(255,255,255,0.04) !important; white-space: nowrap; }
.td-primary  { color: #fff; }
.td-secondary { color: rgba(255,255,255,0.6); }
.td-muted    { color: rgba(255,255,255,0.35); }

/* Row hover */
.tabla-row { transition: background 0.15s, box-shadow 0.15s; }
.tabla-row:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

/* Game pill */
.juego-pill {
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  background: rgba(104,90,255,0.12);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 2rem;
  font-size: 0.72rem; font-weight: 600; color: #9ccfff;
}

/* Duration pill */
.duracion-pill {
  display: inline-block;
  padding: 0.18rem 0.55rem;
  background: rgba(240,255,195,0.1);
  border: 1px solid rgba(240,255,195,0.2);
  border-radius: 2rem;
  font-size: 0.72rem; font-weight: 700; color: #f0ffc3;
}

/* Empty state */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: rgba(104,90,255,0.1);
  border: 1px solid rgba(104,90,255,0.2);
  display: flex; align-items: center; justify-content: center;
  color: #685aff; font-size: 1.5rem;
  margin-bottom: 1rem;
}
.empty-title { font-size: 0.95rem; font-weight: 700; color: rgba(255,255,255,0.5); margin: 0 0 0.35rem; }
.empty-sub   { font-size: 0.8rem; color: rgba(255,255,255,0.25); margin: 0; }

/* Skeleton */
.skeleton {
  background: linear-gradient(90deg,
    rgba(255,255,255,0.04) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.04) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
