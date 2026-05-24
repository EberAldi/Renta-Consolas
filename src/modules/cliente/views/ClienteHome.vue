<template>
  <div>
    <!-- Greeting -->
    <header class="greeting-card mb-4">
      <div>
        <p class="greeting-sub mb-1">Bienvenido de vuelta</p>
        <h1 class="greeting-name">{{ store.user?.nombre ?? 'Jugador' }} 👾</h1>
      </div>
      <router-link to="/cliente/nueva-reserva" class="btn-nueva text-decoration-none">
        <font-awesome-icon icon="plus" class="me-2" />
        Nueva reserva
      </router-link>
    </header>

    <!-- Stats -->
    <section class="stats-row mb-4">
      <div class="stat-card">
        <div class="stat-icon stat-icon--pts">
          <font-awesome-icon icon="tag" />
        </div>
        <div>
          <p class="stat-value">{{ store.puntos }}</p>
          <p class="stat-label">Puntos acumulados</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--total">
          <font-awesome-icon icon="clock" />
        </div>
        <div>
          <p class="stat-value">{{ store.reservaciones.length }}</p>
          <p class="stat-label">Reservas en total</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon--proxima">
          <font-awesome-icon icon="gamepad" />
        </div>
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
        <router-link to="/cliente/mis-reservas" class="section-link">Ver todas →</router-link>
      </header>

      <div v-if="isLoading" class="empty-state">
        <div class="spinner-border text-secondary" style="width: 1.5rem; height: 1.5rem;" />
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
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1.75rem;
  background: rgba(156,207,255,0.06);
  border: 1px solid rgba(156,207,255,0.15);
  border-radius: 1rem;
}
.greeting-sub { font-size: 0.85rem; color: rgba(255,255,255,0.45); margin: 0; }
.greeting-name { font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0; }

.btn-nueva {
  display: inline-flex; align-items: center;
  padding: 0.55rem 1.25rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700;
  border-radius: 0.5rem; font-size: 0.875rem;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.btn-nueva:hover { opacity: 0.88; box-shadow: 0 4px 18px rgba(156,207,255,0.3); color: #0d0d1a; }

/* Stats */
.stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
.stat-card {
  display: flex; align-items: center; gap: 1rem;
  padding: 1.25rem 1.5rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.85rem;
}
.stat-icon {
  width: 44px; height: 44px;
  border-radius: 0.6rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem; flex-shrink: 0;
}
.stat-icon--pts    { background: rgba(240,255,195,0.12); color: #f0ffc3; border: 1px solid rgba(240,255,195,0.2); }
.stat-icon--total  { background: rgba(156,207,255,0.12); color: #9ccfff; border: 1px solid rgba(156,207,255,0.2); }
.stat-icon--proxima{ background: rgba(104,90,255,0.15);  color: #a89eff; border: 1px solid rgba(104,90,255,0.25); }
.stat-value { font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0 0 0.1rem; line-height: 1; }
.stat-label { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin: 0; }

/* Section card */
.section-card {
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem;
  padding: 1.5rem;
}
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
.section-title { font-size: 1rem; font-weight: 700; color: #fff; margin: 0; }
.section-link { font-size: 0.82rem; color: #9ccfff; text-decoration: none; }
.section-link:hover { opacity: 0.8; }

/* Empty */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  gap: 0.75rem; padding: 2.5rem 1rem; text-align: center;
}
.empty-icon { font-size: 2.5rem; color: rgba(255,255,255,0.12); }
.empty-text { font-size: 0.9rem; color: rgba(255,255,255,0.35); margin: 0; }

/* Reservas */
.reservas-list { display: flex; flex-direction: column; gap: 0.65rem; }
.reserva-item {
  display: flex; align-items: center; gap: 1rem;
  padding: 0.85rem 1rem;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 0.65rem;
  transition: background 0.2s;
}
.reserva-item:hover { background: rgba(156,207,255,0.05); }
.reserva-icon {
  width: 36px; height: 36px;
  background: rgba(156,207,255,0.1);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff; flex-shrink: 0;
}
.reserva-info { flex: 1; min-width: 0; }
.reserva-consola { font-size: 0.875rem; font-weight: 600; color: #fff; margin: 0 0 0.15rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.reserva-fecha { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin: 0; }

.reserva-badge {
  padding: 0.2rem 0.65rem;
  border-radius: 2rem;
  font-size: 0.72rem; font-weight: 600;
  white-space: nowrap; flex-shrink: 0;
}
.badge-pendiente  { background: rgba(240,255,195,0.12); color: #f0ffc3; }
.badge-activa     { background: rgba(104,255,150,0.12); color: #6dffaa; }
.badge-completada { background: rgba(156,207,255,0.12); color: #9ccfff; }
.badge-cancelada  { background: rgba(255,107,107,0.12); color: #ff6b6b; }
</style>
