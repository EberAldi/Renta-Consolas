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

    <!-- MAIN ROW -->
    <div class="row g-4">

      <!-- LEFT -->
      <section class="col-12 col-xl-8 d-flex flex-column gap-4">

        <!-- RENTAS ACTIVAS -->
        <article class="dark-card rounded-4 overflow-hidden">
          <header class="px-4 py-3 d-flex align-items-center justify-content-between"
                  style="border-bottom: 1px solid rgba(255,255,255,0.07)">
            <h2 class="fw-black fs-6 mb-0" style="color: #fff">Rentas activas</h2>
            <span class="badge-activas">{{ store.rentasActivas.length }} activa{{ store.rentasActivas.length !== 1 ? 's' : '' }}</span>
          </header>
          <div class="table-responsive">
            <table class="table align-middle mb-0 small rentas-table">
              <thead>
                <tr>
                  <th class="dash-th">Consola</th>
                  <th class="dash-th">Inicio</th>
                  <th class="dash-th">Duración</th>
                  <th class="dash-th">Transcurrido</th>
                  <th class="dash-th">Monto</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="renta in store.rentasActivas" :key="renta.id" class="dash-row">
                  <td class="dash-td fw-semibold" style="color: #fff">{{ renta.consola }}</td>
                  <td class="dash-td" style="color: rgba(255,255,255,0.6)">{{ renta.inicio }}</td>
                  <td class="dash-td">
                    <span class="badge rounded-pill fw-bold"
                          style="background: rgba(240,255,195,0.12); color: #f0ffc3; border: 1px solid rgba(240,255,195,0.2)">
                      {{ renta.duracion }}
                    </span>
                  </td>
                  <td class="dash-td">
                    <span class="timer-badge" :class="timerClase(renta)">
                      {{ tiempoTranscurrido(renta) }}
                    </span>
                  </td>
                  <td class="dash-td fw-bold" style="color: #685aff">
                    ${{ renta.monto }}
                  </td>
                </tr>
                <tr v-if="store.rentasActivas.length === 0">
                  <td colspan="5" class="text-center py-5">
                    <div style="color: rgba(255,255,255,0.2); font-size: 2rem; margin-bottom: 0.5rem">
                      <font-awesome-icon icon="stopwatch" />
                    </div>
                    <p class="small mb-0" style="color: rgba(255,255,255,0.25)">Sin rentas activas</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <!-- GRÁFICA VENTAS SEMANA -->
        <article class="dark-card rounded-4 p-4">
          <h3 class="fw-black fs-6 mb-3" style="color: #fff">Actividad últimos 7 días</h3>
          <div v-if="!store.ventasSemana?.labels?.length" class="chart-empty">
            <font-awesome-icon icon="chart-bar" style="font-size: 2rem; color: rgba(255,255,255,0.1)" />
            <p class="small mb-0 mt-2" style="color: rgba(255,255,255,0.25)">Sin datos de ventas</p>
          </div>
          <div v-else style="height: 220px; position: relative">
            <Bar :data="chartVentas" :options="chartOptions" />
          </div>
        </article>

      </section>

      <!-- RIGHT -->
      <aside class="col-12 col-xl-4 d-flex flex-column gap-3">

        <!-- INGRESOS -->
        <article class="rounded-4 p-4 text-white"
                 style="background: linear-gradient(135deg, #685aff, #9ccfff)">
          <p class="small text-uppercase fw-medium mb-1" style="opacity:.7">Ingresos del día</p>
          <p class="display-5 fw-black mb-0">{{ store.totalIngresos }}</p>
        </article>

        <!-- GRÁFICA CONSOLAS TOP -->
        <article class="dark-card rounded-4 p-4">
          <h3 class="fw-black fs-6 mb-3" style="color: #fff">Consolas más rentadas</h3>
          <div v-if="!store.consolasTop?.labels?.length" class="chart-empty">
            <font-awesome-icon icon="gamepad" style="font-size: 2rem; color: rgba(255,255,255,0.1)" />
            <p class="small mb-0 mt-2" style="color: rgba(255,255,255,0.25)">Sin datos</p>
          </div>
          <div v-else style="height: 200px; position: relative">
            <Doughnut :data="chartConsolas" :options="chartOptionsDoughnut" />
          </div>
        </article>

        <!-- ÚLTIMAS VENTAS -->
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
              <span class="fw-bold small" style="color: #9ccfff">${{ venta.total }}</span>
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
              <span class="spinner-border spinner-border-sm me-2" />Cargando clima...
            </div>
            <div v-else-if="weatherError" class="text-center small opacity-75">No se pudo obtener el clima</div>
            <div v-else-if="weather">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <p class="small mb-0 opacity-75">{{ weather.name }}</p>
                  <p class="display-6 fw-black mb-0">{{ Math.round(weather.main.temp) }}°C</p>
                  <p class="small text-capitalize opacity-75 mb-0">{{ weather.weather[0].description }}</p>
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
          <button class="btn fw-bold text-white" style="background: #685aff; border: none"
                  @click="$router.push('/consolas')">
            <font-awesome-icon icon="gamepad" class="me-2" />Nueva renta
          </button>
          <button class="btn fw-bold"
                  style="background: rgba(156,207,255,0.12); color: #9ccfff; border: 1px solid rgba(156,207,255,0.25)"
                  @click="abrirPOS">
            <font-awesome-icon icon="cash-register" class="me-2" />Abrir POS
          </button>
        </nav>

      </aside>
    </div>

  </div>
</template>

<script>
import { useDashboardStore } from '../stores/dashboardStore'
import { usePosStore } from '../../pos/stores/posStoreSimple'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  ArcElement, Tooltip, Legend, Title,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title)

export default {
  name: 'DashboardView',
  components: { Bar, Doughnut },

  setup() {
    const store = useDashboardStore()
    const pos   = usePosStore()
    const tick  = ref(0)
    let tickInterval = null

    onMounted(() => {
      store.cargarDashboard()
      tickInterval = setInterval(() => { tick.value++ }, 1000)
    })
    onUnmounted(() => clearInterval(tickInterval))

    const stats = computed(() => [
      { label: 'Consolas activas',   value: store.stats.consolasActivas,  color: '#685aff' },
      { label: 'Rentas hoy',         value: store.stats.rentasHoy,         color: '#6dffaa' },
      { label: 'Clientes hoy',       value: store.stats.clientesHoy,       color: '#9ccfff' },
      { label: 'Productos vendidos', value: store.stats.productosVendidos, color: '#f0ffc3' },
    ])

    // Los endpoints devuelven { labels, datasets, detalle } en formato Chart.js
    // Solo aplicamos colores encima
    const DS_COLORS = ['#685aff', '#6dffaa', '#9ccfff', '#f0ffc3', '#ff6b6b']

    const chartVentas = computed(() => {
      const raw = store.ventasSemana
      if (!raw?.labels) return { labels: [], datasets: [] }
      return {
        labels: raw.labels,
        datasets: (raw.datasets ?? []).map((ds, i) => ({
          ...ds,
          backgroundColor: DS_COLORS[i % DS_COLORS.length] + '55',
          borderColor: DS_COLORS[i % DS_COLORS.length],
          borderWidth: 2,
          borderRadius: 6,
        })),
      }
    })

    const DONUT_COLORS = ['#685aff','#6dffaa','#9ccfff','#f0ffc3','#ff6b6b','#f59e0b','#06b6d4']
    const chartConsolas = computed(() => {
      const raw = store.consolasTop
      if (!raw?.labels) return { labels: [], datasets: [] }
      return {
        labels: raw.labels,
        datasets: [{
          ...(raw.datasets?.[0] ?? {}),
          backgroundColor: raw.labels.map((_, i) => DONUT_COLORS[i % DONUT_COLORS.length]),
          borderWidth: 0,
          hoverOffset: 6,
        }],
      }
    })

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` $${ctx.parsed.y}` } },
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)', font: { size: 11 } } },
      },
    }

    const chartOptionsDoughnut = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.6)', font: { size: 11 }, boxWidth: 12, padding: 12 } },
      },
      cutout: '62%',
    }

    return {
      store, pos, stats, tick,
      chartVentas, chartConsolas, chartOptions, chartOptionsDoughnut,
      abrirPOS: () => pos.abrirVenta(),
    }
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
    this.obtenerClima()
  },

  methods: {
    tiempoTranscurrido(renta) {
      void this.tick
      // el backend puede traer el ISO en inicioISO, fechaInicio o inicio
      const raw = renta.inicioISO ?? renta.fechaInicio ?? renta.inicio
      if (!raw) return '--:--'
      const ts = new Date(raw).getTime()
      if (isNaN(ts)) return '--:--'
      const elapsed = Math.max(0, Date.now() - ts)
      const hrs  = Math.floor(elapsed / 3_600_000)
      const mins = Math.floor((elapsed % 3_600_000) / 60_000)
      const secs = Math.floor((elapsed % 60_000) / 1000)
      return `${String(hrs).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`
    },

    timerClase(renta) {
      const raw = renta.inicioISO ?? renta.fechaInicio ?? renta.inicio
      if (!raw || !renta.duracionHoras) return ''
      const ts = new Date(raw).getTime()
      if (isNaN(ts)) return ''
      const elapsed = Date.now() - ts
      const total   = renta.duracionHoras * 3_600_000
      const pct = elapsed / total
      if (pct >= 1)    return 'timer-done'
      if (pct >= 0.85) return 'timer-warn'
      return ''
    },

    async obtenerClima() {
      this.weatherLoading = true
      this.weatherError   = false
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

.rentas-table {
  --bs-table-bg: transparent;
  --bs-table-color: #fff;
  --bs-table-border-color: rgba(255,255,255,0.05);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: #fff;
}
.dash-th {
  padding: 0.75rem 1rem;
  font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.07em;
  color: rgba(255,255,255,0.5);
  background: rgba(104,90,255,0.08) !important;
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}
.dash-td {
  padding: 0.8rem 1rem;
  border-color: rgba(255,255,255,0.04) !important;
  white-space: nowrap;
}
.dash-row { transition: background 0.15s; }
.dash-row:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

/* Timer badge */
.timer-badge {
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  font-weight: 700;
  color: #6dffaa;
  background: rgba(109,255,170,0.08);
  border: 1px solid rgba(109,255,170,0.2);
  border-radius: 0.4rem;
  padding: 0.15rem 0.5rem;
}
.timer-badge.timer-warn {
  color: #f0ffc3;
  background: rgba(240,255,195,0.08);
  border-color: rgba(240,255,195,0.2);
}
.timer-badge.timer-done {
  color: #ff6b6b;
  background: rgba(255,107,107,0.08);
  border-color: rgba(255,107,107,0.2);
  animation: blink-red 1s ease-in-out infinite;
}
@keyframes blink-red { 0%,100% { opacity:1 } 50% { opacity:0.4 } }

.badge-activas {
  padding: 0.2rem 0.65rem;
  background: rgba(109,255,170,0.1);
  border: 1px solid rgba(109,255,170,0.25);
  border-radius: 2rem;
  font-size: 0.72rem; font-weight: 600;
  color: #6dffaa;
}

/* Chart empty state */
.chart-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 140px;
}
</style>
