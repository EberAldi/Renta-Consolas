<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Reporte de reservaciones
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Todas las reservas registradas en el sistema</p>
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
          <p class="stat-value" style="color: var(--nx-text)">{{ store.resumenReservaciones.total }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Pendientes</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ store.resumenReservaciones.pendientes }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Completadas</p>
          <p class="stat-value" style="color: var(--nx-ok)">{{ store.resumenReservaciones.completadas }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Canceladas</p>
          <p class="stat-value" style="color: var(--nx-danger)">{{ store.resumenReservaciones.canceladas }}</p>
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
              <th class="th-cell">Cliente</th>
              <th class="th-cell">Consola</th>
              <th class="th-cell">Fecha inicio</th>
              <th class="th-cell">Duración</th>
              <th class="th-cell">Estado</th>
              <th class="th-cell d-none d-lg-table-cell">Registrada</th>
              <th class="th-cell">Acciones</th>
            </tr>
          </thead>

          <tbody v-if="store.loadingReservaciones">
            <tr v-for="n in 6" :key="n">
              <td colspan="8" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="res in reservacionesFiltradas" :key="res.id" class="tabla-row">
              <td class="td-cell  td-muted" style="font-size: 0.75rem">
                #{{ res.id }}
              </td>
              <td class="td-cell">
                <div>
                  <p class="fw-semibold small mb-0 td-primary">
                    {{ res.cliente?.nombre ?? res.clienteId ?? '—' }}
                  </p>
                  <p class="mb-0 td-muted" style="font-size: 0.75rem">
                    {{ res.cliente?.email ?? '' }}
                  </p>
                </div>
              </td>
              <td class="td-cell td-accent fw-semibold">
                {{ res.consola?.nombre ?? res.consolaId ?? '—' }}
              </td>
              <td class="td-cell td-secondary" style="font-size: 0.85rem">
                {{ formatFecha(res.fechaInicio) }}
              </td>
              <td class="td-cell td-secondary">
                {{ res.duracionHoras ?? res.duracion ?? '—' }}h
              </td>
              <td class="td-cell">
                <span class="badge fw-semibold px-3 py-2" :style="badgeEstado(res.estado)">
                  {{ res.estado ?? '—' }}
                </span>
              </td>
              <td class="td-cell td-muted d-none d-lg-table-cell" style="font-size: 0.78rem">
                {{ formatFecha(res.createdAt) }}
              </td>
              <td class="td-cell">
                <div class="d-flex gap-1">
                  <button
                    v-if="res.estado === 'pendiente'"
                    class="btn-accion btn-confirmar-res"
                    :disabled="accionando === res.id"
                    @click="handleConfirmar(res)"
                    title="Confirmar llegada"
                  >
                    <span v-if="accionando === res.id" class="spinner-border spinner-border-sm" />
                    <font-awesome-icon v-else icon="check" />
                  </button>
                  <button
                    v-if="res.estado === 'pendiente' || res.estado === 'activa'"
                    class="btn-accion btn-cancelar-res"
                    :disabled="accionando === res.id"
                    @click="handleCancelar(res.id)"
                    title="Cancelar reservación"
                  >
                    <span v-if="accionando === res.id" class="spinner-border spinner-border-sm" />
                    <font-awesome-icon v-else icon="times" />
                  </button>
                  <span v-if="res.estado === 'completada' || res.estado === 'cancelada'" class="td-muted" style="font-size: 0.75rem">—</span>
                </div>
              </td>
            </tr>

            <tr v-if="reservacionesFiltradas.length === 0">
              <td colspan="8">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <font-awesome-icon icon="calendar-check" />
                  </div>
                  <p class="empty-title">Sin reservaciones</p>
                  <p class="empty-sub">
                    {{ filtroActivo !== 'todas' ? `No hay registros con estado "${filtroActivo}"` : 'Aún no hay reservaciones en el sistema' }}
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
import Swal from '@/service/alerts'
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
      accionando: null,
      filtros: [
        { label: 'Todas',      value: 'todas',      color: 'var(--nx-text)' },
        { label: 'Pendientes', value: 'pendiente',   color: 'var(--nx-text)' },
        { label: 'Activas',    value: 'activa',      color: 'var(--nx-text)' },
        { label: 'Completadas',value: 'completada',  color: 'var(--nx-ok)' },
        { label: 'Canceladas', value: 'cancelada',   color: 'var(--nx-danger)' },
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
    async handleConfirmar(res) {
      const { isConfirmed } = await Swal.fire({
        title: '¿Confirmar llegada?',
        text: 'Se creará la sesión y se registrará la llegada del cliente.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, confirmar',
        cancelButtonText: 'No',
      })
      if (!isConfirmed) return
      try {
        this.accionando = res.id
        await this.store.confirmarReservacion({
          id:            res.id,
          clienteId:     res.clienteId,
          consolaId:     res.consolaId ?? res.consola?.id,
          duracionHoras: res.duracionHoras ?? res.duracion,
          fechaInicio:   res.fechaInicio,
        })
        Swal.fire({ icon: 'success', title: 'Confirmada', text: 'Sesión creada correctamente', timer: 1800, showConfirmButton: false })
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Error', text: e?.response?.data?.message ?? 'No se pudo confirmar' })
      } finally {
        this.accionando = null
      }
    },
    async handleCancelar(id) {
      const { isConfirmed } = await Swal.fire({
        title: '¿Cancelar reservación?',
        text: 'Esta acción no se puede deshacer.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, cancelar',
        cancelButtonText: 'No',
      })
      if (!isConfirmed) return
      try {
        this.accionando = id
        await this.store.cancelarReservacion(id)
        Swal.fire({ icon: 'success', title: 'Cancelada', timer: 1500, showConfirmButton: false })
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Error', text: e?.response?.data?.message ?? 'No se pudo cancelar' })
      } finally {
        this.accionando = null
      }
    },
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    },
    badgeEstado(estado) {
      const map = {
        pendiente:  { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' },
        activa:     { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' },
        completada: { background: 'var(--nx-ok-soft)', color: 'var(--nx-ok)', border: '1px solid var(--nx-ok-line)' },
        cancelada:  { background: 'var(--nx-danger-soft)', color: 'var(--nx-danger)', border: '1px solid var(--nx-danger-line)' },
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
/* Override Bootstrap white table background */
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
  font-size: 0.75rem;
  font-weight: 600;
  
 
  color: var(--nx-text-2);
  background: var(--nx-raised);
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell {
  padding: 0.9rem 1rem;
  border-color: var(--nx-line) !important;
  white-space: nowrap;
}
.td-primary { color: var(--nx-text); }
.td-accent   { color: var(--nx-text); }
.td-secondary { color: var(--nx-text-2); }
.td-muted    { color: var(--nx-muted); }

/* Row hover — inset left accent */
.tabla-row { transition: background 0.15s; }
.tabla-row:hover {
  background: var(--nx-raised) !important;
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
.empty-title {
  font-size: 0.95rem; font-weight: 600;
  color: var(--nx-text-2); margin: 0 0 0.35rem;
}
.empty-sub {
  font-size: 0.8rem; color: var(--nx-muted); margin: 0;
}

/* Action buttons */
.btn-accion {
  display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px;
  border: none; border-radius: 0.4rem;
  font-size: 0.75rem; cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}
.btn-accion:disabled { opacity: 0.4; cursor: not-allowed; }
.btn-accion:not(:disabled):hover { opacity: 0.85; }
.btn-confirmar-res { background: var(--nx-ok-soft); color: var(--nx-ok); border: 1px solid var(--nx-ok-line); }
.btn-cancelar-res  { background: var(--nx-danger-soft); color: var(--nx-danger); border: 1px solid var(--nx-danger-line); }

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
