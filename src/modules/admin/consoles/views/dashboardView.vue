<template>
  <div class="d-flex flex-column gap-4">

    <!-- HEADER -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-2">
      <div>
        <h1 class="fw-black fs-4 mb-0" style="color: #fff">Dashboard</h1>
        <time class="small text-capitalize" style="color: rgba(255,255,255,0.4)">
          {{ fechaActual }}
        </time>
      </div>
      <div class="px-3 py-2 rounded-3 small fw-bold d-flex align-items-center gap-2"
           style="background: rgba(240,255,195,0.1); border: 1px solid rgba(240,255,195,0.25); color: #f0ffc3">
        <font-awesome-icon icon="clock" />
        Turno activo
      </div>
    </header>

    <!-- STATS -->
    <section class="row g-3">
      <div class="col-6 col-lg-3" v-for="stat in stats" :key="stat.label">
        <article class="stat-card h-100 p-4 rounded-4"
          :style="{ borderBottom: '3px solid ' + stat.color }">
          <p class="fw-black fs-2 mb-0" style="color: #fff">{{ stat.value }}</p>
          <p class="small fw-medium mb-0 mt-1" style="color: rgba(255,255,255,0.45)">
            {{ stat.label }}
          </p>
        </article>
      </div>
    </section>

    <!-- MAIN -->
    <div class="row g-4">

      <!-- LEFT -->
      <section class="col-12 col-xl-8 d-flex flex-column gap-4">

        <!-- RENTAS ACTIVAS -->
        <article class="dark-card rounded-4 overflow-hidden">
          <header class="px-4 py-3" style="border-bottom: 1px solid rgba(255,255,255,0.07)">
            <h2 class="fw-black fs-6 mb-0" style="color: #fff">Rentas activas</h2>
          </header>
          <div class="table-responsive">
            <table class="table align-middle mb-0 small">
              <thead>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.07)">
                  <th class="px-4 py-3 fw-bold border-0" style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.02)">#</th>
                  <th class="py-3 fw-bold border-0" style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.02)">Consola</th>
                  <th class="py-3 fw-bold border-0" style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.02)">Inicio</th>
                  <th class="py-3 fw-bold border-0" style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.02)">Duración</th>
                  <th class="py-3 fw-bold border-0" style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.02)">Monto</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="renta in store.rentasActivas" :key="renta.id" class="table-row-dark">
                  <td class="px-4" style="color: rgba(255,255,255,0.35)">{{ renta.id }}</td>
                  <td class="fw-semibold" style="color: #fff">{{ renta.consola }}</td>
                  <td style="color: rgba(255,255,255,0.6)">{{ renta.inicio }}</td>
                  <td>
                    <span class="badge rounded-pill fw-bold"
                          style="background: rgba(240,255,195,0.12); color: #f0ffc3">
                      {{ renta.duracion }}
                    </span>
                  </td>
                  <td class="fw-bold" style="color: #685aff">
                    ${{ renta.monto }}
                  </td>
                </tr>
                <tr v-if="store.rentasActivas.length === 0">
                  <td colspan="5" class="text-center py-4" style="color: rgba(255,255,255,0.25)">
                    Sin rentas activas
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <!-- INGRESOS -->
        <article class="rounded-4 p-4 text-white"
                 style="background: linear-gradient(135deg, #685aff, #9ccfff)">
          <p class="small text-uppercase fw-medium mb-1" style="opacity:.7">
            Ingresos del día
          </p>
          <p class="display-5 fw-black mb-0">
            {{ store.totalIngresos }}
          </p>
        </article>

      </section>

      <!-- RIGHT -->
      <aside class="col-12 col-xl-4 d-flex flex-column gap-3">

        <!-- VENTAS -->
        <article class="dark-card rounded-4 overflow-hidden">
          <header class="px-4 py-3" style="border-bottom: 1px solid rgba(255,255,255,0.07)">
            <h3 class="fw-black fs-6 mb-0" style="color: #fff">Últimas ventas</h3>
          </header>
          <ul class="list-unstyled mb-0">
            <li v-for="venta in store.ultimasVentas" :key="venta.id"
                class="d-flex justify-content-between align-items-center px-4 py-3"
                style="border-bottom: 1px solid rgba(255,255,255,0.05)">
              <div>
                <p class="mb-0 fw-semibold small" style="color: #fff">{{ venta.producto }}</p>
                <span class="small" style="color: rgba(255,255,255,0.35)">x{{ venta.cantidad }}</span>
              </div>
              <span class="fw-bold small" style="color: #9ccfff">
                ${{ venta.total }}
              </span>
            </li>
            <li v-if="store.ultimasVentas.length === 0" class="px-4 py-4 text-center small"
                style="color: rgba(255,255,255,0.25)">Sin ventas recientes</li>
          </ul>
        </article>

        <!-- CLIMA -->
        <article class="rounded-4 overflow-hidden text-white"
                 style="background: linear-gradient(135deg, #685aff, #9ccfff)">
          <div class="p-4">
            <div v-if="weatherLoading" class="text-center py-2 small">
              <span class="spinner-border spinner-border-sm me-2" />
              Cargando clima...
            </div>
            <div v-else-if="weatherError" class="text-center small opacity-75">
              No se pudo obtener el clima
            </div>
            <div v-else-if="weather">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <p class="small mb-0 opacity-75">{{ weather.name }}</p>
                  <p class="display-6 fw-black mb-0">
                    {{ Math.round(weather.main.temp) }}°C
                  </p>
                  <p class="small text-capitalize opacity-75 mb-0">
                    {{ weather.weather[0].description }}
                  </p>
                </div>
                <img :src="`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`" width="64" />
              </div>
            </div>
          </div>
        </article>

        <!-- ACCIONES -->
        <nav class="dark-card rounded-4 p-3 d-flex flex-column gap-2">
          <p class="fw-bold small text-uppercase mb-1" style="color: rgba(255,255,255,0.4); letter-spacing: 0.06em">
            Acciones rápidas
          </p>
          <button class="btn fw-bold text-white"
                  style="background: #685aff; border: none"
                  @click="$router.push('/consolas')">
            <font-awesome-icon icon="gamepad" class="me-2" />
            Nueva renta
          </button>
          <button class="btn fw-bold"
                  style="background: rgba(156,207,255,0.12); color: #9ccfff; border: 1px solid rgba(156,207,255,0.25)"
                  @click="abrirPOS">
            <font-awesome-icon icon="cash-register" class="me-2" />
            Abrir POS
          </button>
        </nav>

      </aside>
    </div>

    <!-- MODAL POS -->
    <PosModal v-if="pos.modalAbierto" />

  </div>
</template>

<script>
import { useDashboardStore } from '../stores/dashboardStore'
import { usePosStore } from '../../pos/stores/posStoreSimple'
import PosModal from '../../pos/components/posSimple.vue'
import { computed } from 'vue'

export default {
  name: 'DashboardView',
  components: { PosModal },
  setup() {
    const store = useDashboardStore()
    const pos = usePosStore()

    const stats = computed(() => [
      { label: 'Consolas activas',    value: store.stats.consolasActivas,   color: '#685aff' },
      { label: 'Rentas hoy',          value: store.stats.rentasHoy,          color: '#6dffaa' },
      { label: 'Clientes hoy',        value: store.stats.clientesHoy,        color: '#9ccfff' },
      { label: 'Productos vendidos',  value: store.stats.productosVendidos,  color: '#f0ffc3' },
    ])

    const abrirPOS = () => {
      pos.abrirVenta({ id: 1, nombre: 'Caja Principal', precioPorHora: 50 })
    }

    return { store, pos, stats, abrirPOS }
  },

  data() {
    return {
      weather: null,
      weatherLoading: false,
      weatherError: false,
    }
  },

  computed: {
    fechaActual() {
      return new Date().toLocaleDateString('es-MX', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      })
    },
  },

  mounted() {
    this.store.cargarDashboard()
    this.obtenerClima()
  },

  methods: {
    async obtenerClima() {
      this.weatherLoading = true
      this.weatherError = false
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation.getCurrentPosition(res, rej)
        )
        const { latitude, longitude } = pos.coords
        const apiKey = import.meta.env.VITE_WEATHER_API_KEY
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric&lang=es`
        )
        this.weather = await res.json()
      } catch {
        this.weatherError = true
      } finally {
        this.weatherLoading = false
      }
    },
  },
}
</script>

<style scoped>
.dark-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
}
.stat-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  transition: transform 0.2s;
}
.stat-card:hover { transform: translateY(-2px); }
.table-row-dark { border-color: rgba(255,255,255,0.05) !important; }
.table-row-dark td { border-color: rgba(255,255,255,0.05) !important; padding: 0.75rem 0; }
</style>
