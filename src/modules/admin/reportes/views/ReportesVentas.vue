<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="file-alt" class="text-white small" />
          </div>
          Reporte de Ventas
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Historial completo de transacciones</p>
      </div>
      <button
        class="btn btn-sm fw-bold d-flex align-items-center gap-2"
        style="background: rgba(104,90,255,0.15); color: #685aff; border: 1px solid rgba(104,90,255,0.3)"
        @click="store.fetchVentas()"
      >
        <font-awesome-icon icon="history" />
        Actualizar
      </button>
    </header>

    <!-- Stats -->
    <div class="row g-3">
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Total ventas</p>
          <p class="stat-value" style="color: #685aff">{{ store.resumenVentas.total }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Monto total</p>
          <p class="stat-value" style="color: #6dffaa">${{ store.resumenVentas.monto.toFixed(2) }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Efectivo</p>
          <p class="stat-value" style="color: #9ccfff">{{ store.resumenVentas.efectivo }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">QR / Digital</p>
          <p class="stat-value" style="color: #f0ffc3">{{ store.resumenVentas.qr }}</p>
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
              <th class="th-cell">Empleado</th>
              <th class="th-cell">Productos</th>
              <th class="th-cell">Sesión</th>
              <th class="th-cell">Pago sesión</th>
              <th class="th-cell">Descuento</th>
              <th class="th-cell">Total</th>
              <th class="th-cell d-none d-lg-table-cell">Fecha</th>
            </tr>
          </thead>

          <tbody v-if="store.loadingVentas">
            <tr v-for="n in 6" :key="n">
              <td colspan="8" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="venta in store.ventas" :key="venta.id" class="tabla-row">
              <td class="td-cell font-monospace td-muted" style="font-size: 0.75rem">
                #{{ venta.id }}
              </td>
              <td class="td-cell">
                <span class="fw-semibold td-primary">
                  {{ venta.empleado?.name ?? venta.empleadoId ?? '—' }}
                </span>
              </td>
              <td class="td-cell" style="max-width: 200px">
                <div class="d-flex flex-column gap-1">
                  <span
                    v-for="d in venta.detalles" :key="d.id"
                    class="producto-pill"
                  >
                    {{ d.producto?.nombre ?? '—' }}
                    <span class="td-muted">×{{ d.cantidad }}</span>
                  </span>
                  <span v-if="!venta.detalles?.length" class="td-muted" style="font-size: 0.8rem">—</span>
                </div>
              </td>
              <td class="td-cell td-secondary">
                {{ venta.sesionId ? `#${venta.sesionId}` : '—' }}
              </td>
              <td class="td-cell">
                <span v-if="venta.sesion?.pagoEstado" class="badge fw-semibold px-3 py-2" :style="badgeMetodo(venta.sesion.pagoEstado)">
                  {{ labelMetodo(venta.sesion.pagoEstado) }}
                </span>
                <span v-else class="td-muted" style="font-size: 0.8rem">—</span>
              </td>
              <td class="td-cell td-secondary">
                ${{ Number(venta.descuento ?? 0).toFixed(2) }}
              </td>
              <td class="td-cell fw-black td-green">
                ${{ Number(venta.total ?? 0).toFixed(2) }}
              </td>
              <td class="td-cell td-muted d-none d-lg-table-cell" style="font-size: 0.8rem">
                {{ formatFecha(venta.creadoEn) }}
              </td>
            </tr>

            <tr v-if="store.ventas.length === 0">
              <td colspan="8">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <font-awesome-icon icon="file-alt" />
                  </div>
                  <p class="empty-title">Sin ventas registradas</p>
                  <p class="empty-sub">Aún no hay transacciones en el sistema</p>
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
import { useReportesStore } from '../stores/reportesStore'

export default {
  name: 'ReportesVentas',
  setup() {
    const store = useReportesStore()
    onMounted(() => store.fetchVentas())
    return { store }
  },
  methods: {
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    },
    badgeMetodo(metodo) {
      if (metodo === 'efectivo')
        return { background: 'rgba(109,255,170,0.12)', color: '#6dffaa', border: '1px solid rgba(109,255,170,0.25)' }
      if (metodo === 'qr')
        return { background: 'rgba(156,207,255,0.12)', color: '#9ccfff', border: '1px solid rgba(156,207,255,0.25)' }
      return { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }
    },
    labelMetodo(metodo) {
      return { efectivo: '💵 Efectivo', qr: '📱 QR' }[metodo] ?? metodo ?? '—'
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
/* Override Bootstrap white table background */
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
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(255,255,255,0.55);
  background: rgba(104,90,255,0.08);
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell {
  padding: 0.9rem 1rem;
  border-color: rgba(255,255,255,0.04) !important;
  white-space: nowrap;
}
.td-primary  { color: #fff; }
.td-secondary { color: rgba(255,255,255,0.6); }
.td-muted    { color: rgba(255,255,255,0.35); }
.td-green    { color: #6dffaa; }

/* Row hover — inset left accent */
.tabla-row { transition: background 0.15s, box-shadow 0.15s; }
.tabla-row:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

.producto-pill {
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.5rem;
  background: rgba(104,90,255,0.1);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600; color: #9ccfff;
  white-space: nowrap;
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
.empty-title {
  font-size: 0.95rem; font-weight: 700;
  color: rgba(255,255,255,0.5); margin: 0 0 0.35rem;
}
.empty-sub {
  font-size: 0.8rem; color: rgba(255,255,255,0.25); margin: 0;
}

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
