<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="medal" class="text-white small" />
          </div>
          Reporte de Usuarios
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Puntos acumulados y detalle de sesiones</p>
      </div>
      <button
        class="btn btn-sm fw-bold d-flex align-items-center gap-2"
        style="background: rgba(104,90,255,0.15); color: #685aff; border: 1px solid rgba(104,90,255,0.3)"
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
          <p class="stat-value" style="color: #685aff">{{ store.rankingClientes.length }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Puntos totales</p>
          <p class="stat-value" style="color: #f0ffc3">{{ totalPuntos }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Promedio puntos</p>
          <p class="stat-value" style="color: #9ccfff">{{ promedioPuntos }}</p>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="stat-card">
          <p class="stat-label">Sesiones totales</p>
          <p class="stat-value" style="color: #6dffaa">{{ store.sesionesDetalle.length }}</p>
        </div>
      </div>
    </div>

    <!-- Ranking -->
    <section class="tabla-section">
      <header class="px-4 py-3 d-flex align-items-center justify-content-between"
              style="border-bottom: 1px solid rgba(255,255,255,0.07)">
        <h2 class="fw-black fs-6 mb-0" style="color: #fff">Ranking de puntos</h2>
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
                <span v-if="i === 0" class="pos-badge" style="background: rgba(255,215,0,0.15); color: #ffd700; border-color: rgba(255,215,0,0.3)">🥇 1</span>
                <span v-else-if="i === 1" class="pos-badge" style="background: rgba(192,192,192,0.12); color: #c0c0c0; border-color: rgba(192,192,192,0.3)">🥈 2</span>
                <span v-else-if="i === 2" class="pos-badge" style="background: rgba(205,127,50,0.12); color: #cd7f32; border-color: rgba(205,127,50,0.3)">🥉 3</span>
                <span v-else class="td-muted font-monospace" style="font-size: 0.8rem">{{ i + 1 }}</span>
              </td>
              <td class="td-cell">
                <div class="d-flex align-items-center gap-2">
                  <img v-if="cliente.avatar" :src="cliente.avatar" width="28" height="28"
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
                  <font-awesome-icon icon="star" style="font-size: 0.65rem" />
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
              style="border-bottom: 1px solid rgba(255,255,255,0.07)">
        <h2 class="fw-black fs-6 mb-0" style="color: #fff">Detalle de sesiones</h2>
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
              <td class="td-cell font-monospace td-muted" style="font-size: 0.75rem">#{{ sesion.id }}</td>
              <td class="td-cell">
                <p class="fw-semibold small mb-0 td-primary">{{ sesion.cliente?.nombre ?? '—' }}</p>
                <p class="mb-0 td-muted" style="font-size: 0.72rem">{{ sesion.cliente?.email ?? '' }}</p>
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

.tabla-section {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1rem;
  overflow: hidden;
}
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

.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.07em;
  color: rgba(255,255,255,0.55);
  background: rgba(104,90,255,0.08);
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}
.td-cell { padding: 0.9rem 1rem; border-color: rgba(255,255,255,0.04) !important; white-space: nowrap; }
.td-primary  { color: #fff; }
.td-accent   { color: #9ccfff; }
.td-secondary { color: rgba(255,255,255,0.6); }
.td-muted    { color: rgba(255,255,255,0.35); }

.tabla-row { transition: background 0.15s, box-shadow 0.15s; }
.tabla-row:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

.badge-info {
  padding: 0.2rem 0.65rem;
  background: rgba(104,90,255,0.12);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 2rem;
  font-size: 0.72rem; font-weight: 600;
  color: #9ccfff;
}

.puntos-badge {
  display: inline-flex; align-items: center; gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  background: rgba(240,255,195,0.1);
  border: 1px solid rgba(240,255,195,0.25);
  border-radius: 2rem;
  font-size: 0.8rem; font-weight: 700;
  color: #f0ffc3;
}

.pos-badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border: 1px solid;
  border-radius: 2rem;
  font-size: 0.78rem; font-weight: 700;
}

.avatar-placeholder {
  width: 28px; height: 28px; flex-shrink: 0;
  border-radius: 50%;
  background: rgba(104,90,255,0.25);
  border: 1px solid rgba(104,90,255,0.4);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700; color: #9ccfff;
}

.tipo-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600;
  border: 1px solid;
}
.tipo-badge.reservada {
  background: rgba(156,207,255,0.1); color: #9ccfff;
  border-color: rgba(156,207,255,0.25);
}
.tipo-badge.directa {
  background: rgba(109,255,170,0.1); color: #6dffaa;
  border-color: rgba(109,255,170,0.25);
}

.empty-state { display: flex; justify-content: center; padding: 3rem 1rem; }
.empty-title { font-size: 0.9rem; color: rgba(255,255,255,0.3); margin: 0; }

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
