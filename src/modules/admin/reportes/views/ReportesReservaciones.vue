<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="calendar-check" class="text-white small" />
          </div>
          Reporte de Reservaciones
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Todas las reservas registradas en el sistema</p>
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
          @click="store.fetchReservaciones()"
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
          <p class="stat-value" style="color: #685aff">{{ store.resumenReservaciones.total }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Pendientes</p>
          <p class="stat-value" style="color: #f0ffc3">{{ store.resumenReservaciones.pendientes }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Completadas</p>
          <p class="stat-value" style="color: #6dffaa">{{ store.resumenReservaciones.completadas }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Canceladas</p>
          <p class="stat-value" style="color: #ff6b6b">{{ store.resumenReservaciones.canceladas }}</p>
        </div>
      </div>
    </div>

    <!-- Table -->
    <section class="rounded-4 overflow-hidden"
             style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.07)">
              <th class="th-cell">#</th>
              <th class="th-cell">Cliente</th>
              <th class="th-cell">Consola</th>
              <th class="th-cell">Fecha inicio</th>
              <th class="th-cell">Duración</th>
              <th class="th-cell">Estado</th>
              <th class="th-cell">Registrada</th>
            </tr>
          </thead>

          <tbody v-if="store.loadingReservaciones">
            <tr v-for="n in 6" :key="n">
              <td colspan="7" class="p-4">
                <div class="skeleton" style="height: 16px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="res in reservacionesFiltradas" :key="res.id" class="tabla-row">
              <td class="td-cell font-monospace" style="color: rgba(255,255,255,0.35); font-size: 0.75rem">
                #{{ res.id }}
              </td>
              <td class="td-cell">
                <div>
                  <p class="fw-semibold small mb-0" style="color: #fff">
                    {{ res.cliente?.nombre ?? res.clienteId ?? '—' }}
                  </p>
                  <p class="mb-0" style="font-size: 0.72rem; color: rgba(255,255,255,0.35)">
                    {{ res.cliente?.email ?? '' }}
                  </p>
                </div>
              </td>
              <td class="td-cell" style="color: #9ccfff; font-weight: 600">
                {{ res.consola?.nombre ?? res.consolaId ?? '—' }}
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.7); font-size: 0.85rem">
                {{ formatFecha(res.fechaInicio) }}
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.6)">
                {{ res.duracionHoras ?? res.duracion ?? '—' }}h
              </td>
              <td class="td-cell">
                <span class="badge fw-semibold px-3 py-2" :style="badgeEstado(res.estado)">
                  {{ res.estado ?? '—' }}
                </span>
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.35); font-size: 0.78rem">
                {{ formatFecha(res.createdAt) }}
              </td>
            </tr>

            <tr v-if="reservacionesFiltradas.length === 0">
              <td colspan="7" class="text-center p-5">
                <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                     style="width: 60px; height: 60px; background: rgba(104,90,255,0.1)">
                  <font-awesome-icon icon="calendar-check" style="color: #685aff; font-size: 1.4rem" />
                </div>
                <p class="fw-semibold mb-0" style="color: rgba(255,255,255,0.35)">
                  No hay reservaciones {{ filtroActivo !== 'todas' ? `con estado "${filtroActivo}"` : '' }}
                </p>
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
import { useReportesStore } from '../stores/reportesStore'

export default {
  name: 'ReportesReservaciones',
  setup() {
    const store = useReportesStore()
    onMounted(() => store.fetchReservaciones())
    return { store }
  },
  data() {
    return {
      filtroActivo: 'todas',
      filtros: [
        { label: 'Todas',      value: 'todas',      color: '#685aff' },
        { label: 'Pendientes', value: 'pendiente',   color: '#f0ffc3' },
        { label: 'Activas',    value: 'activa',      color: '#9ccfff' },
        { label: 'Completadas',value: 'completada',  color: '#6dffaa' },
        { label: 'Canceladas', value: 'cancelada',   color: '#ff6b6b' },
      ],
    }
  },
  computed: {
    reservacionesFiltradas() {
      if (this.filtroActivo === 'todas') return this.store.reservaciones
      return this.store.reservaciones.filter((r) => r.estado === this.filtroActivo)
    },
  },
  methods: {
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    },
    badgeEstado(estado) {
      const map = {
        pendiente:  { background: 'rgba(240,255,195,0.12)', color: '#f0ffc3', border: '1px solid rgba(240,255,195,0.25)' },
        activa:     { background: 'rgba(156,207,255,0.12)', color: '#9ccfff', border: '1px solid rgba(156,207,255,0.25)' },
        completada: { background: 'rgba(109,255,170,0.12)', color: '#6dffaa', border: '1px solid rgba(109,255,170,0.25)' },
        cancelada:  { background: 'rgba(255,107,107,0.12)', color: '#ff6b6b', border: '1px solid rgba(255,107,107,0.25)' },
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

.th-cell {
  padding: 0.75rem 1rem; font-size: 0.72rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.05em;
  color: rgba(255,255,255,0.4);
  background: rgba(255,255,255,0.02);
  border: none;
}
.td-cell { padding: 0.85rem 1rem; border-color: rgba(255,255,255,0.05) !important; }
.tabla-row { transition: background 0.15s; }
.tabla-row:hover { background: rgba(104,90,255,0.05); }

.skeleton {
  background: linear-gradient(90deg,
    rgba(255,255,255,0.05) 25%,
    rgba(255,255,255,0.09) 50%,
    rgba(255,255,255,0.05) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
