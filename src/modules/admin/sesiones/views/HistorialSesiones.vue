<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Historial de sesiones
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Registro completo de todas las sesiones</p>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <button
          v-for="f in filtros" :key="f.value"
          class="nx-filter"
            :aria-pressed="filtroActivo === f.value"
          @click="filtroActivo = f.value"
        >
          {{ f.label }}
        </button>
        <button
          class="btn btn-sm fw-semibold d-flex align-items-center gap-2"
          style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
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
          <p class="stat-value" style="color: var(--nx-text)">{{ store.historial.length }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Activas</p>
          <p class="stat-value" style="color: var(--nx-ok)">{{ contar('activa') }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Finalizadas</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ contar('finalizada') }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Ingresos</p>
          <p class="stat-value" style="color: var(--nx-text)">${{ ingresosTotales }}</p>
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
              <td class="td-cell  td-muted" style="font-size: 0.75rem">
                #{{ s.id }}
              </td>
              <td class="td-cell">
                <p class="fw-semibold small mb-0 td-primary">{{ s.consola?.nombre ?? '—' }}</p>
                <p class="mb-0 td-muted" style="font-size: 0.75rem">{{ s.consola?.tipo ?? '' }}</p>
              </td>
              <td class="td-cell">
                <span v-if="s.juego" class="juego-pill">
                  <font-awesome-icon icon="compact-disc" style="font-size: 0.75rem" />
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
              <td class="td-cell fw-semibold" style="color: var(--nx-text)">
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
        { label: 'Todas',    value: 'todas',   color: 'var(--nx-text)' },
        { label: 'Activas',  value: 'activa',  color: 'var(--nx-ok)' },
        { label: 'Cerradas', value: 'cerrada', color: 'var(--nx-text)' },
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
        activa:    { background: 'var(--nx-ok-soft)', color: 'var(--nx-ok)', border: '1px solid var(--nx-ok-line)' },
        cerrada:   { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' },
        cancelada: { background: 'var(--nx-danger-soft)', color: 'var(--nx-danger)', border: '1px solid var(--nx-danger-line)' },
      }
      return map[estado] ?? { background: 'var(--nx-raised)', color: 'var(--nx-text-2)', border: '1px solid var(--nx-line)' }
    },
  },
}
</script>

<style scoped>
.stat-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  padding: 1.25rem 1.5rem;
}
.stat-label {
  font-size: 0.75rem; font-weight: 600; 
  color: var(--nx-muted); margin: 0 0 0.4rem;
}
.stat-value { font-size: 1.75rem; font-weight: 600; margin: 0; line-height: 1; }

/* Table container */
.tabla-section {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: var(--nx-text);
  --bs-table-border-color: var(--nx-line);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: var(--nx-text);
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.75rem; font-weight: 600;
 
  color: var(--nx-text-2);
  background: var(--nx-raised) !important;
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell { padding: 0.9rem 1rem; border-color: var(--nx-line) !important; white-space: nowrap; }
.td-primary  { color: var(--nx-text); }
.td-secondary { color: var(--nx-text-2); }
.td-muted    { color: var(--nx-muted); }

/* Row hover */
.tabla-row { transition: background 0.15s; }
.tabla-row:hover {
  background: var(--nx-raised) !important;
}

/* Game pill */
.juego-pill {
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.2rem 0.6rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600; color: var(--nx-text);
}

/* Duration pill */
.duracion-pill {
  display: inline-block;
  padding: 0.18rem 0.55rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600; color: var(--nx-text);
}

/* Empty state */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 1.5rem;
  margin-bottom: 1rem;
}
.empty-title { font-size: 0.95rem; font-weight: 600; color: var(--nx-text-2); margin: 0 0 0.35rem; }
.empty-sub   { font-size: 0.8rem; color: var(--nx-muted); margin: 0; }

/* Skeleton */
.skeleton {
  background: linear-gradient(90deg,
    var(--nx-raised) 25%,
    #2f2f32 50%,
    var(--nx-raised) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
