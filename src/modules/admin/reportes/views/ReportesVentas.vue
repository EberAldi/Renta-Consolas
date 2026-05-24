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
    <section class="rounded-4 overflow-hidden"
             style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.07)">
              <th class="th-cell">#</th>
              <th class="th-cell">Empleado</th>
              <th class="th-cell">Sesión</th>
              <th class="th-cell">Método pago</th>
              <th class="th-cell">Items</th>
              <th class="th-cell">Total</th>
              <th class="th-cell">Fecha</th>
            </tr>
          </thead>

          <tbody v-if="store.loadingVentas">
            <tr v-for="n in 6" :key="n">
              <td colspan="7" class="p-4">
                <div class="skeleton" style="height: 16px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="venta in store.ventas" :key="venta.id" class="tabla-row">
              <td class="td-cell font-monospace" style="color: rgba(255,255,255,0.35); font-size: 0.75rem">
                #{{ venta.id }}
              </td>
              <td class="td-cell">
                <span class="fw-semibold" style="color: #fff">
                  {{ venta.empleado?.nombre ?? venta.empleadoId ?? '—' }}
                </span>
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.5)">
                {{ venta.sesionId ? `#${venta.sesionId}` : '—' }}
              </td>
              <td class="td-cell">
                <span class="badge fw-semibold px-3 py-2" :style="badgeMetodo(venta.metodoPago)">
                  {{ labelMetodo(venta.metodoPago) }}
                </span>
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.6)">
                {{ venta.items?.length ?? 0 }} ítem{{ (venta.items?.length ?? 0) !== 1 ? 's' : '' }}
              </td>
              <td class="td-cell fw-black" style="color: #6dffaa">
                ${{ Number(venta.total ?? 0).toFixed(2) }}
              </td>
              <td class="td-cell" style="color: rgba(255,255,255,0.4); font-size: 0.8rem">
                {{ formatFecha(venta.createdAt ?? venta.fecha) }}
              </td>
            </tr>

            <tr v-if="store.ventas.length === 0">
              <td colspan="7" class="text-center p-5">
                <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                     style="width: 60px; height: 60px; background: rgba(104,90,255,0.1)">
                  <font-awesome-icon icon="file-alt" style="color: #685aff; font-size: 1.4rem" />
                </div>
                <p class="fw-semibold mb-0" style="color: rgba(255,255,255,0.35)">No hay ventas registradas</p>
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
