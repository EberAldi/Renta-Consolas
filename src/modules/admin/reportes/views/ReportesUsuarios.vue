<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Reporte de usuarios
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Puntos acumulados y detalle de sesiones</p>
      </div>
      <button
        class="btn btn-sm fw-semibold d-flex align-items-center gap-2"
        style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
        @click="cargar"
      >
        <font-awesome-icon icon="history" />
        Actualizar
      </button>
    </header>

    <!-- Stats -->
    <div class="row g-3">
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Clientes</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ store.rankingClientes.length }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Puntos totales</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ totalPuntos }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Promedio puntos</p>
          <p class="stat-value" style="color: var(--nx-text)">{{ promedioPuntos }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Sesiones totales</p>
          <p class="stat-value" style="color: var(--nx-ok)">{{ store.sesionesDetalle.length }}</p>
        </div>
      </div>
    </div>

    <!-- Ranking -->
    <section class="tabla-section">
      <header class="px-4 py-3 d-flex align-items-center justify-content-between"
              style="border-bottom: 1px solid var(--nx-line)">
        <h2 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Ranking de puntos</h2>
        <span class="badge-info">{{ store.rankingClientes.length }} clientes</span>
      </header>
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th class="th-cell">#</th>
              <th class="th-cell">Cliente</th>
              <th class="th-cell">Correo</th>
              <th class="th-cell">Descuento</th>
              <th class="th-cell">Puntos</th>
            </tr>
          </thead>
          <tbody v-if="store.loadingRanking">
            <tr v-for="n in 5" :key="n">
              <td colspan="5" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="(cliente, i) in rankingOrdenado" :key="cliente.id" class="tabla-row">
              <td class="td-cell">
                <span :class="i < 3 ? 'fw-semibold' : 'td-muted'">{{ i + 1 }}</span>
              </td>
              <td class="td-cell">
                <div class="d-flex align-items-center gap-2">
                  <img alt="" v-if="cliente.avatar" :src="cliente.avatar" width="28" height="28"
                       class="rounded-circle" style="object-fit: cover; flex-shrink: 0" />
                  <div v-else class="avatar-placeholder">{{ (cliente.nombre ?? '?')[0].toUpperCase() }}</div>
                  <p class="fw-semibold small mb-0 td-primary">{{ cliente.nombre }}</p>
                </div>
              </td>
              <td class="td-cell td-muted" style="font-size: 0.82rem">{{ cliente.email ?? '—' }}</td>
              <td class="td-cell td-secondary" style="font-size: 0.82rem">
                {{ cliente.descuentoActual ? `${Number(cliente.descuentoActual).toFixed(0)}%` : '—' }}
              </td>
              <td class="td-cell">
                <span class="puntos-badge">
                  <font-awesome-icon icon="star" style="font-size: 0.75rem" />
                  {{ cliente.puntosAcumulados ?? 0 }}
                </span>
              </td>
            </tr>
            <tr v-if="store.rankingClientes.length === 0">
              <td colspan="5"><div class="empty-state"><p class="empty-title">Sin datos</p></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Sesiones detalle -->
    <section class="tabla-section">
      <header class="px-4 py-3 d-flex align-items-center justify-content-between"
              style="border-bottom: 1px solid var(--nx-line)">
        <h2 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Detalle de sesiones</h2>
        <span class="badge-info">{{ store.sesionesDetalle.length }} sesiones</span>
      </header>
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th class="th-cell">#</th>
              <th class="th-cell">Cliente</th>
              <th class="th-cell">Consola</th>
              <th class="th-cell">Empleado</th>
              <th class="th-cell">Inicio</th>
              <th class="th-cell">Duración</th>
              <th class="th-cell">Tipo</th>
            </tr>
          </thead>
          <tbody v-if="store.loadingSesiones">
            <tr v-for="n in 6" :key="n">
              <td colspan="7" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="sesion in store.sesionesDetalle" :key="sesion.id" class="tabla-row">
              <td class="td-cell  td-muted" style="font-size: 0.75rem">#{{ sesion.id }}</td>
              <td class="td-cell">
                <p class="fw-semibold small mb-0 td-primary">{{ sesion.cliente?.nombre ?? '—' }}</p>
                <p class="mb-0 td-muted" style="font-size: 0.75rem">{{ sesion.cliente?.email ?? '' }}</p>
              </td>
              <td class="td-cell td-accent fw-semibold">{{ sesion.consola?.nombre ?? '—' }}</td>
              <td class="td-cell td-secondary" style="font-size: 0.82rem">{{ sesion.empleado?.nombre ?? '—' }}</td>
              <td class="td-cell td-secondary" style="font-size: 0.82rem">{{ formatFecha(sesion.inicio) }}</td>
              <td class="td-cell td-secondary">{{ sesion.duracionHoras ?? '—' }}h</td>
              <td class="td-cell">
                <span v-if="sesion.esReservada" class="tipo-badge reservada">Reservada</span>
                <span v-else class="tipo-badge directa">Directa</span>
              </td>
            </tr>
            <tr v-if="store.sesionesDetalle.length === 0">
              <td colspan="7"><div class="empty-state"><p class="empty-title">Sin sesiones</p></div></td>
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
  name: 'ReportesUsuarios',
  setup() {
    const store = useReportesStore()
    onMounted(() => {
      store.fetchRankingClientes()
      store.fetchSesionesDetalle()
    })
    return { store }
  },
  computed: {
    rankingOrdenado() {
      return [...this.store.rankingClientes].sort(
        (a, b) => (b.puntosAcumulados ?? 0) - (a.puntosAcumulados ?? 0)
      )
    },
    totalPuntos() {
      return this.store.rankingClientes.reduce((acc, c) => acc + (c.puntosAcumulados ?? 0), 0)
    },
    promedioPuntos() {
      if (!this.store.rankingClientes.length) return 0
      return Math.round(this.totalPuntos / this.store.rankingClientes.length)
    },
  },
  methods: {
    cargar() {
      this.store.fetchRankingClientes()
      this.store.fetchSesionesDetalle()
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

.tabla-section {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  overflow: hidden;
}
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

.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.75rem; font-weight: 600;
 
  color: var(--nx-text-2);
  background: var(--nx-raised);
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}
.td-cell { padding: 0.9rem 1rem; border-color: var(--nx-line) !important; white-space: nowrap; }
.td-primary  { color: var(--nx-text); }
.td-accent   { color: var(--nx-text); }
.td-secondary { color: var(--nx-text-2); }
.td-muted    { color: var(--nx-muted); }

.tabla-row { transition: background 0.15s; }
.tabla-row:hover {
  background: var(--nx-raised) !important;
}

.badge-info {
  padding: 0.2rem 0.65rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600;
  color: var(--nx-text);
}

.puntos-badge {
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.8rem; font-weight: 600;
  color: var(--nx-text);
}

.pos-badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border: 1px solid;
  border-radius: 2rem;
  font-size: 0.78rem; font-weight: 600;
}

.avatar-placeholder {
  width: 28px; height: 28px; flex-shrink: 0;
  border-radius: 50%;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 600; color: var(--nx-text);
}

.tipo-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600;
  border: 1px solid;
}
.tipo-badge.reservada {
  background: var(--nx-raised); color: var(--nx-text);
  border-color: var(--nx-line);
}
.tipo-badge.directa {
  background: var(--nx-ok-soft); color: var(--nx-ok);
  border-color: var(--nx-ok-line);
}

.empty-state { display: flex; justify-content: center; padding: 3rem 1rem; }
.empty-title { font-size: 0.9rem; color: var(--nx-muted); margin: 0; }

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
