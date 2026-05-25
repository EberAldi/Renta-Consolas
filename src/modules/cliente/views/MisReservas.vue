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
      <div class="spinner-border" style="color: #9ccfff; width: 1.8rem; height: 1.8rem;" />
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
            <font-awesome-icon icon="tag" style="font-size: 0.65rem; color: #f0ffc3" />
            <span>+{{ r.puntosGanados ?? r.puntos_ganados ?? 0 }} pts</span>
          </div>
          <button
            v-if="r.estado === 'pendiente'"
            class="btn-pagar-res"
            @click="abrirPago(r)"
          >
            <font-awesome-icon icon="credit-card" class="me-1" style="font-size: 0.7rem" />
            Pagar
          </button>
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

  <PagoReserva
    v-if="pagoReserva.reservacionId"
    v-model="pagoReserva.mostrar"
    :reservacion-id="pagoReserva.reservacionId"
    :total="pagoReserva.total"
    @pagado="onPagado"
  />
</template>

<script>
import { useClienteStore } from '../store/clienteStore'
import PagoReserva from '../components/PagoReserva.vue'
import Swal from 'sweetalert2'

export default {
  name: 'MisReservas',
  components: { PagoReserva },
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return {
      isLoading: false,
      cancelando: null,
      activeTab: 'todas',
      pagoReserva: { mostrar: false, reservacionId: null, total: 0 },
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
    abrirPago(reservacion) {
      const total = reservacion.total
        ?? reservacion.monto
        ?? ((reservacion.consola?.precioPorHora ?? 0) * (reservacion.duracionHoras ?? reservacion.duracion ?? 1))
      this.pagoReserva = { mostrar: true, reservacionId: reservacion.id, total }
    },
    async onPagado() {
      await this.store.fetchReservaciones()
    },
    async confirmarCancelar(id) {
      const result = await Swal.fire({
        icon: 'warning',
        title: '¿Cancelar reserva?',
        text: 'Esta acción no se puede deshacer',
        showCancelButton: true,
        confirmButtonColor: '#ff6b6b',
        cancelButtonColor: '#685aff',
        confirmButtonText: 'Sí, cancelar',
        cancelButtonText: 'No',
        background: '#12122a',
        color: '#fff',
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
.page-title { font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0 0 0.3rem; }
.page-sub { font-size: 0.9rem; color: rgba(255,255,255,0.4); margin: 0; }

.btn-nueva {
  display: inline-flex; align-items: center;
  padding: 0.55rem 1.25rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700;
  border-radius: 0.5rem; font-size: 0.875rem;
  transition: opacity 0.2s;
  flex-shrink: 0;
}
.btn-nueva:hover { opacity: 0.88; color: #0d0d1a; }

/* Tabs */
.tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.tab-btn {
  display: flex; align-items: center; gap: 0.5rem;
  padding: 0.45rem 1rem;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 2rem;
  color: rgba(255,255,255,0.5);
  font-size: 0.855rem; font-weight: 500;
  cursor: pointer; transition: all 0.2s;
}
.tab-btn:hover { color: #fff; background: rgba(255,255,255,0.08); }
.tab-active { background: rgba(156,207,255,0.12) !important; border-color: rgba(156,207,255,0.3) !important; color: #9ccfff !important; }
.tab-count {
  padding: 0.05rem 0.45rem;
  background: rgba(255,255,255,0.1);
  border-radius: 1rem;
  font-size: 0.72rem;
}
.tab-active .tab-count { background: rgba(156,207,255,0.2); }

/* Empty */
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 4rem 1rem; text-align: center; }
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: rgba(156,207,255,0.07);
  border: 1px solid rgba(156,207,255,0.15);
  display: flex; align-items: center; justify-content: center;
  color: rgba(156,207,255,0.5); font-size: 1.5rem;
  margin-bottom: 0.5rem;
}
.empty-title { font-size: 0.95rem; font-weight: 700; color: rgba(255,255,255,0.5); margin: 0; }
.empty-text { font-size: 0.85rem; color: rgba(255,255,255,0.3); margin: 0; }

/* Cards */
.reservas-list { display: flex; flex-direction: column; gap: 0.75rem; }
.reserva-card {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.1rem 1.25rem;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.85rem;
  flex-wrap: wrap;
  transition: background 0.2s, border-color 0.2s;
}
.reserva-card:hover { background: rgba(156,207,255,0.04); border-color: rgba(156,207,255,0.15); }

.reserva-left { display: flex; align-items: center; gap: 0.9rem; flex: 1; min-width: 0; }
.reserva-icon {
  width: 42px; height: 42px;
  background: rgba(156,207,255,0.1); border-radius: 0.6rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff; font-size: 1.1rem; flex-shrink: 0;
}
.reserva-nombre { font-size: 0.9rem; font-weight: 700; color: #fff; margin: 0 0 0.2rem; }
.reserva-detalle { font-size: 0.78rem; color: rgba(255,255,255,0.4); margin: 0; }
.dot { margin: 0 0.25rem; opacity: 0.5; }
.reserva-notas { font-size: 0.75rem; color: rgba(255,255,255,0.3); margin: 0.2rem 0 0; font-style: italic; }

.reserva-right { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; justify-content: flex-end; }
.reserva-badge {
  padding: 0.22rem 0.7rem; border-radius: 2rem;
  font-size: 0.72rem; font-weight: 600; white-space: nowrap;
}
.badge-pendiente  { background: rgba(240,255,195,0.12); color: #f0ffc3; }
.badge-activa     { background: rgba(104,255,150,0.12); color: #6dffaa; }
.badge-completada { background: rgba(156,207,255,0.12); color: #9ccfff; }
.badge-cancelada  { background: rgba(255,107,107,0.12); color: #ff6b6b; }

.reserva-pts {
  display: flex; align-items: center; gap: 0.3rem;
  font-size: 0.75rem; color: rgba(255,255,255,0.35);
}

.btn-pagar-res {
  padding: 0.25rem 0.7rem;
  background: rgba(104,90,255,0.15);
  border: 1px solid rgba(104,90,255,0.35);
  border-radius: 0.4rem;
  color: #9ccfff; font-size: 0.75rem; font-weight: 600;
  cursor: pointer; transition: all 0.2s;
}
.btn-pagar-res:hover { background: rgba(104,90,255,0.3); border-color: #685aff; }

.btn-cancelar {
  padding: 0.25rem 0.7rem;
  background: rgba(255,107,107,0.1);
  border: 1px solid rgba(255,107,107,0.25);
  border-radius: 0.4rem;
  color: #ff6b6b; font-size: 0.75rem; font-weight: 600;
  cursor: pointer; transition: all 0.2s;
}
.btn-cancelar:hover { background: rgba(255,107,107,0.2); border-color: #ff6b6b; }
</style>
