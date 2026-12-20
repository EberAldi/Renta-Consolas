<template>
  <div>
    <!-- Greeting -->
    <header class="greeting-card mb-4">
      <div>
        <h1 class="greeting-name">Tus reservas y puntos</h1>
        <p class="greeting-sub">Cuenta de {{ store.user?.nombre ?? 'cliente' }}</p>
      </div>
      <router-link to="/cliente/nueva-reserva" class="btn-nueva text-decoration-none">
        <font-awesome-icon icon="plus" class="me-2" />
        Nueva reserva
      </router-link>
    </header>

    <!-- Stats -->
    <section class="stats-row mb-4">
      <div class="stat-card">
        <div>
          <p class="stat-value">{{ store.puntos }}</p>
          <p class="stat-label">Puntos acumulados</p>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <p class="stat-value">{{ store.reservaciones.length }}</p>
          <p class="stat-label">Reservas en total</p>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <p class="stat-value">{{ store.reservacionesProximas.length }}</p>
          <p class="stat-label">Próximas sesiones</p>
        </div>
      </div>
    </section>

    <!-- Recent reservations -->
    <section class="section-card">
      <header class="section-header">
        <h2 class="section-title">Reservas recientes</h2>
        <router-link to="/cliente/mis-reservas" class="section-link">Ver todas</router-link>
      </header>

      <div v-if="isLoading" class="empty-state">
        <div class="spinner-border text-body-secondary" style="width: 1.5rem; height: 1.5rem;" />
      </div>

      <div v-else-if="store.reservaciones.length === 0" class="empty-state">
        <font-awesome-icon icon="gamepad" class="empty-icon" />
        <p class="empty-text">Aún no tienes reservas</p>
        <router-link to="/cliente/nueva-reserva" class="btn-nueva text-decoration-none" style="padding: 0.45rem 1.1rem; font-size: 0.85rem">
          Hacer mi primera reserva
        </router-link>
      </div>

      <div v-else class="reservas-list">
        <div
          v-for="r in recientes"
          :key="r.id"
          class="reserva-item"
        >
          <div class="reserva-icon">
            <font-awesome-icon :icon="consolaIcon(r.consola_tipo)" />
          </div>
          <div class="reserva-info">
            <p class="reserva-consola">{{ r.consola_nombre ?? 'Consola' }}</p>
            <p class="reserva-fecha">{{ formatFecha(r.fecha) }} · {{ r.hora_inicio }} · {{ r.duracion }}h</p>
          </div>
          <span class="reserva-badge" :class="`badge-${r.estado}`">{{ estadoLabel(r.estado) }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { useClienteStore } from '../store/clienteStore'

export default {
  name: 'ClienteHome',
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return { isLoading: false }
  },
  computed: {
    recientes() {
      return this.store.reservaciones.slice(0, 4)
    },
  },
  async mounted() {
    this.isLoading = true
    await this.store.fetchReservaciones()
    this.isLoading = false
  },
  methods: {
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    },
    estadoLabel(estado) {
      return { pendiente: 'Pendiente', activa: 'Activa', completada: 'Completada', cancelada: 'Cancelada' }[estado] ?? estado
    },
    consolaIcon(tipo) {
      return tipo === 'xbox' ? ['fab', 'xbox'] : tipo === 'playstation' ? ['fab', 'playstation'] : 'gamepad'
    },
  },
}
</script>

<style scoped>
/* Greeting */
.greeting-card {
  display: flex;
  align-items: end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}
.greeting-sub { font-size: 0.85rem; color: var(--nx-text-2); margin: 0; }
.greeting-name { font-size: 1.6rem; font-weight: 600; color: var(--nx-text); margin: 0; }

.btn-nueva {
  display: inline-flex; align-items: center;
  padding: 0.55rem 1.25rem;
  background: var(--nx-accent);
  color: var(--nx-text); font-weight: 600;
  border-radius: 0.5rem; font-size: 0.875rem;
  transition: opacity 0.2s;
}
.btn-nueva:hover { opacity: 0.88; color: var(--nx-text); }

/* Stats */
.stats-row { display: flex; flex-wrap: wrap; gap: 16px 48px; padding-block: 20px; border-block: 1px solid var(--nx-line); }
.stat-value { font-variant-numeric: tabular-nums; font-stretch: 78%; font-size: 2rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.1rem; line-height: 1; }
.stat-label { font-size: 0.78rem; color: var(--nx-muted); margin: 0; }

/* Section card */
.section-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  padding: 1.5rem;
}
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
.section-title { font-size: 1rem; font-weight: 600; color: var(--nx-text); margin: 0; }
.section-link { font-size: 0.82rem; color: var(--nx-text); text-decoration: none; }
.section-link:hover { opacity: 0.8; }

/* Empty */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  gap: 0.75rem; padding: 2.5rem 1rem; text-align: center;
}
.empty-icon { font-size: 2.5rem; color: var(--nx-muted); }
.empty-text { font-size: 0.9rem; color: var(--nx-muted); margin: 0; }

/* Reservas */
.reservas-list { display: flex; flex-direction: column; gap: 0.65rem; }
.reserva-item {
  display: flex; align-items: center; gap: 1rem;
  padding: 0.85rem 1rem;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 0.65rem;
  transition: background 0.2s;
}
.reserva-item:hover { background: var(--nx-raised); }
.reserva-icon {
  width: 36px; height: 36px;
  background: var(--nx-raised);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); flex-shrink: 0;
}
.reserva-info { flex: 1; min-width: 0; }
.reserva-consola { font-size: 0.875rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.reserva-fecha { font-size: 0.78rem; color: var(--nx-muted); margin: 0; }

.reserva-badge {
  padding: 0.2rem 0.65rem;
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600;
  white-space: nowrap; flex-shrink: 0;
}
.badge-pendiente  { background: var(--nx-raised); color: var(--nx-text); }
.badge-activa     { background: var(--nx-ok-soft); color: var(--nx-ok); }
.badge-completada { background: var(--nx-raised); color: var(--nx-text); }
.badge-cancelada  { background: var(--nx-danger-soft); color: var(--nx-danger); }
</style>
