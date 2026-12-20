<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Reporte de ventas
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Historial completo de transacciones</p>
      </div>
      <button
        class="btn btn-sm fw-semibold d-flex align-items-center gap-2"
        style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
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
          <p class="stat-value" style="color: var(--nx-text)">{{ store.resumenVentas.total }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Monto total</p>
          <p class="stat-value" style="color: var(--nx-ok)">${{ store.resumenVentas.monto.toFixed(2) }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Efectivo</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ store.resumenVentas.efectivo }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">QR / Digital</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ store.resumenVentas.qr }}</p>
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
              <td class="td-cell  td-muted" style="font-size: 0.75rem">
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
              <td class="td-cell fw-semibold td-green">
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
        return { background: 'var(--nx-ok-soft)', color: 'var(--nx-ok)', border: '1px solid var(--nx-ok-line)' }
      if (metodo === 'qr')
        return { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' }
      return { background: 'var(--nx-raised)', color: 'var(--nx-text-2)', border: '1px solid var(--nx-line)' }
    },
    labelMetodo(metodo) {
      return { efectivo: 'Efectivo', qr: 'QR' }[metodo] ?? metodo ?? '—'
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
.td-primary  { color: var(--nx-text); }
.td-secondary { color: var(--nx-text-2); }
.td-muted    { color: var(--nx-muted); }
.td-green    { color: var(--nx-ok); }

/* Row hover — inset left accent */
.tabla-row { transition: background 0.15s; }
.tabla-row:hover {
  background: var(--nx-raised) !important;
}

.producto-pill {
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.5rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600; color: var(--nx-text);
  white-space: nowrap;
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
