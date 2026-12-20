<template>
  <div>
    <header class="page-header mb-4">
      <div>
        <h1 class="page-title">Mis reservas</h1>
        <p class="page-sub">Historial completo de tus sesiones</p>
      </div>
      <router-link to="/cliente/nueva-reserva" class="btn-nueva text-decoration-none">
        <font-awesome-icon icon="plus" class="me-2" />
        Nueva
      </router-link>
    </header>

    <!-- Tabs -->
    <div class="tabs mb-4">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ 'tab-active': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
        <span class="tab-count">{{ countTab(tab.key) }}</span>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="isLoading" class="empty-state">
      <div class="spinner-border" style="color: var(--nx-text); width: 1.8rem; height: 1.8rem;" />
      <p class="empty-text mt-2">Cargando reservas...</p>
    </div>

    <!-- Empty -->
    <div v-else-if="filtradas.length === 0" class="empty-state">
      <div class="empty-icon-wrap">
        <font-awesome-icon icon="gamepad" />
      </div>
      <p class="empty-title">Sin reservas</p>
      <p class="empty-text">No hay reservas en esta categoría</p>
      <router-link v-if="activeTab !== 'pasadas'" to="/cliente/nueva-reserva" class="btn-nueva text-decoration-none mt-1" style="padding: 0.45rem 1.1rem; font-size: 0.85rem">
        Hacer una reserva
      </router-link>
    </div>

    <!-- List -->
    <div v-else class="reservas-list">
      <div v-for="r in filtradas" :key="r.id" class="reserva-card">
        <div class="reserva-left">
          <div class="reserva-icon">
            <font-awesome-icon :icon="consolaIcon(r.consola?.tipo)" />
          </div>
          <div>
            <p class="reserva-nombre">{{ r.consola?.nombre ?? 'Consola' }}</p>
            <p class="reserva-detalle">
              {{ formatFecha(r.fechaInicio) }}
              <span v-if="r.horaInicio" class="dot">·</span>
              <span v-if="r.horaInicio">{{ r.horaInicio }}</span>
              <span class="dot">·</span>
              {{ r.duracionHoras ?? r.duracion ?? '?' }}h
            </p>
            <p v-if="r.notas" class="reserva-notas">{{ r.notas }}</p>
          </div>
        </div>

        <div class="reserva-right">
          <span class="reserva-badge" :class="`badge-${r.estado}`">{{ estadoLabel(r.estado) }}</span>
          <div class="reserva-pts">
            <font-awesome-icon icon="tag" style="font-size: 0.75rem; color: var(--nx-text)" />
            <span>+{{ r.puntosGanados ?? r.puntos_ganados ?? 0 }} pts</span>
          </div>
          <button
            v-if="r.estado === 'pendiente'"
            class="btn-cancelar"
            :disabled="cancelando === r.id"
            @click="confirmarCancelar(r.id)"
          >
            <span v-if="cancelando === r.id" class="spinner-border spinner-border-sm" style="width: 0.75rem; height: 0.75rem;" />
            <template v-else>Cancelar</template>
          </button>
        </div>
      </div>
    </div>
  </div>

</template>

<script>
import { useClienteStore } from '../store/clienteStore'
import Swal from '@/service/alerts'

export default {
  name: 'MisReservas',
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return {
      isLoading: false,
      cancelando: null,
      activeTab: 'todas',
      tabs: [
        { key: 'todas',    label: 'Todas' },
        { key: 'proximas', label: 'Próximas' },
        { key: 'pasadas',  label: 'Anteriores' },
      ],
    }
  },
  computed: {
    filtradas() {
      if (this.activeTab === 'proximas') return this.store.reservacionesProximas
      if (this.activeTab === 'pasadas')  return this.store.reservacionesPasadas
      return this.store.reservaciones
    },
  },
  async mounted() {
    this.isLoading = true
    await this.store.fetchReservaciones()
    this.isLoading = false
  },
  methods: {
    countTab(key) {
      if (key === 'proximas') return this.store.reservacionesProximas.length
      if (key === 'pasadas')  return this.store.reservacionesPasadas.length
      return this.store.reservaciones.length
    },
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    },
    estadoLabel(estado) {
      return { pendiente: 'Pendiente', activa: 'Activa', completada: 'Completada', cancelada: 'Cancelada' }[estado] ?? estado
    },
    consolaIcon(tipo) {
      if (tipo === 'xbox') return ['fab', 'xbox']
      if (tipo === 'playstation') return ['fab', 'playstation']
      return 'desktop'
    },
    async confirmarCancelar(id) {
      const result = await Swal.fire({
        icon: 'warning',
        title: '¿Cancelar reserva?',
        text: 'Esta acción no se puede deshacer',
        showCancelButton: true,
        confirmButtonText: 'Sí, cancelar',
        cancelButtonText: 'No',
      })
      if (result.isConfirmed) {
        this.cancelando = id
        await this.store.cancelarReserva(id)
        this.cancelando = null
      }
    },
  },
}
</script>

<style scoped>
.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.page-title { font-size: 1.6rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.3rem; }
.page-sub { font-size: 0.9rem; color: var(--nx-muted); margin: 0; }

.btn-nueva {
  display: inline-flex; align-items: center;
  padding: 0.55rem 1.25rem;
  background: var(--nx-accent);
  color: var(--nx-text); font-weight: 600;
  border-radius: 0.5rem; font-size: 0.875rem;
  transition: opacity 0.2s;
  flex-shrink: 0;
}
.btn-nueva:hover { opacity: 0.88; color: var(--nx-text); }

/* Tabs */
.tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.tab-btn {
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.45rem 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  color: var(--nx-text-2);
  font-size: 0.855rem; font-weight: 500;
  cursor: pointer; transition: background-color 0.2s, border-color 0.2s, color 0.2s, opacity 0.2s;
}
.tab-btn:hover { color: var(--nx-text); background: var(--nx-raised); }
.tab-active { background: var(--nx-raised) !important; border-color: var(--nx-line) !important; color: var(--nx-text) !important; }
.tab-count {
  padding: 0.05rem 0.45rem;
  background: var(--nx-raised);
  border-radius: 1rem;
  font-size: 0.75rem;
}
.tab-active .tab-count { background: var(--nx-raised); }

/* Empty */
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 4rem 1rem; text-align: center; }
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 1.5rem;
  margin-bottom: 0.5rem;
}
.empty-title { font-size: 0.95rem; font-weight: 600; color: var(--nx-text-2); margin: 0; }
.empty-text { font-size: 0.85rem; color: var(--nx-muted); margin: 0; }

/* Cards */
.reservas-list { display: flex; flex-direction: column; gap: 0.75rem; }
.reserva-card {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.1rem 1.25rem;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 0.85rem;
  flex-wrap: wrap;
  transition: background 0.2s, border-color 0.2s;
}
.reserva-card:hover { background: var(--nx-raised); border-color: var(--nx-line); }

.reserva-left { display: flex; align-items: center; gap: 0.9rem; flex: 1; min-width: 0; }
.reserva-icon {
  width: 42px; height: 42px;
  background: var(--nx-raised); border-radius: 0.6rem;
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 1.1rem; flex-shrink: 0;
}
.reserva-nombre { font-size: 0.9rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.2rem; }
.reserva-detalle { font-size: 0.78rem; color: var(--nx-muted); margin: 0; }
.dot { margin: 0 0.25rem; opacity: 0.5; }
.reserva-notas { font-size: 0.75rem; color: var(--nx-muted); margin: 0.2rem 0 0; }

.reserva-right { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; justify-content: flex-end; }
.reserva-badge {
  padding: 0.22rem 0.7rem; border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600; white-space: nowrap;
}
.badge-pendiente  { background: var(--nx-raised); color: var(--nx-text); }
.badge-activa     { background: var(--nx-ok-soft); color: var(--nx-ok); }
.badge-completada { background: var(--nx-raised); color: var(--nx-text); }
.badge-cancelada  { background: var(--nx-danger-soft); color: var(--nx-danger); }

.reserva-pts {
  display: flex; align-items: center; gap: 0.3rem;
  font-size: 0.75rem; color: var(--nx-muted);
}


.btn-cancelar {
  padding: 0.25rem 0.7rem;
  background: var(--nx-danger-soft);
  border: 1px solid var(--nx-danger-line);
  border-radius: 0.4rem;
  color: var(--nx-danger); font-size: 0.75rem; font-weight: 600;
  cursor: pointer; transition: background-color 0.2s, border-color 0.2s, color 0.2s, opacity 0.2s;
}
.btn-cancelar:hover { background: var(--nx-danger-soft); border-color: var(--nx-danger); }

@media (max-width: 575px) {
  .reserva-card { flex-direction: column; align-items: stretch; gap: 12px; }
  .reserva-right { justify-content: flex-start; }
  .btn-cancelar { margin-left: auto; }
}
</style>
