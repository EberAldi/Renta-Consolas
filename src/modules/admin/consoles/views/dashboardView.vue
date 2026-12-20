<template>
  <div class="d-flex flex-column gap-4">

    <!-- HEADER -->
    <header class="d-flex align-items-end justify-content-between flex-wrap gap-3">
      <div>
        <h1>Turno de hoy</h1>
        <time class="fecha">{{ fechaActual }}</time>
      </div>
      <div class="d-flex gap-2">
        <button class="nx-btn nx-btn--secondary nx-btn--sm" @click="abrirPOS">Abrir punto de venta</button>
        <button class="nx-btn nx-btn--primary nx-btn--sm" @click="$router.push('/consolas')">Nueva renta</button>
      </div>
    </header>

    <!-- STATS -->
    <dl class="cifras">
      <div>
        <dt>Ingresos del día</dt>
        <dd>{{ store.totalIngresos }}</dd>
      </div>
      <div v-for="stat in stats" :key="stat.label">
        <dt>{{ stat.label }}</dt>
        <dd>{{ stat.value }}</dd>
      </div>
    </dl>

    <!-- MAIN ROW -->
    <div class="row g-4">

      <!-- LEFT -->
      <section class="col-12 col-xl-8 d-flex flex-column gap-4">

        <!-- RENTAS ACTIVAS -->
        <article class="dark-card rounded-4 overflow-hidden">
          <header class="px-4 py-3 d-flex align-items-center justify-content-between"
                  style="border-bottom: 1px solid var(--nx-line)">
            <h2 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Rentas activas</h2>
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
                  <td class="dash-td fw-semibold" style="color: var(--nx-text)">{{ renta.consola }}</td>
                  <td class="dash-td" style="color: var(--nx-text-2)">{{ renta.inicio }}</td>
                  <td class="dash-td">
                    <span class="badge rounded-pill fw-semibold"
                          style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)">
                      {{ renta.duracion }}
                    </span>
                  </td>
                  <td class="dash-td">
                    <span class="timer-badge" :class="timerClase(renta)">
                      {{ tiempoTranscurrido(renta) }}
                    </span>
                  </td>
                  <td class="dash-td fw-semibold" style="color: var(--nx-text)">
                    ${{ renta.monto }}
                  </td>
                </tr>
                <tr v-if="store.rentasActivas.length === 0">
                  <td colspan="5" class="text-center py-5">
                    <div style="color: var(--nx-muted); font-size: 2rem; margin-bottom: 0.5rem">
                      <font-awesome-icon icon="stopwatch" />
                    </div>
                    <p class="small mb-0" style="color: var(--nx-muted)">Sin rentas activas</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <!-- GRÁFICA VENTAS SEMANA -->
        <article class="dark-card rounded-4 p-4">
          <h3 class="fw-semibold fs-6 mb-3" style="color: var(--nx-text)">Actividad últimos 7 días</h3>
          <div v-if="!store.ventasSemana?.labels?.length" class="chart-empty">
            <font-awesome-icon icon="chart-bar" style="font-size: 2rem; color: var(--nx-muted)" />
            <p class="small mb-0 mt-2" style="color: var(--nx-muted)">Sin datos de ventas</p>
          </div>
          <div v-else style="height: 220px; position: relative">
            <Bar :data="chartVentas" :options="chartOptions" />
          </div>
        </article>

      </section>

      <!-- RIGHT -->
      <aside class="col-12 col-xl-4 d-flex flex-column gap-3">

        <!-- GRÁFICA CONSOLAS TOP -->
        <article class="dark-card rounded-4 p-4">
          <h3 class="fw-semibold fs-6 mb-3" style="color: var(--nx-text)">Consolas más rentadas</h3>
          <div v-if="!store.consolasTop?.labels?.length" class="chart-empty">
            <font-awesome-icon icon="gamepad" style="font-size: 2rem; color: var(--nx-muted)" />
            <p class="small mb-0 mt-2" style="color: var(--nx-muted)">Sin datos</p>
          </div>
          <div v-else style="height: 200px; position: relative">
            <Bar :data="chartConsolas" :options="chartOptionsConsolas" />
          </div>
        </article>

        <!-- ÚLTIMAS VENTAS -->
        <article class="dark-card rounded-4 overflow-hidden">
          <header class="px-4 py-3" style="border-bottom: 1px solid var(--nx-line)">
            <h3 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Últimas ventas</h3>
          </header>
          <ul class="list-unstyled mb-0">
            <li v-for="venta in store.ultimasVentas" :key="venta.id"
                class="d-flex justify-content-between align-items-center px-4 py-3"
                style="border-bottom: 1px solid var(--nx-line)">
              <div>
                <p class="mb-0 fw-semibold small" style="color: var(--nx-text)">{{ venta.producto }}</p>
                <span class="small" style="color: var(--nx-muted)">x{{ venta.cantidad }}</span>
              </div>
              <span class="fw-semibold small" style="color: var(--nx-text)">${{ venta.total }}</span>
            </li>
            <li v-if="store.ultimasVentas.length === 0" class="px-4 py-4 text-center small"
                style="color: var(--nx-muted)">Sin ventas recientes</li>
          </ul>
        </article>

        <!-- CLIMA -->
        <article class="dark-card rounded-4 overflow-hidden">
          <div class="p-4">
            <div v-if="weatherLoading" class="text-center py-2 small">
              <span class="spinner-border spinner-border-sm me-2" />Cargando clima...
            </div>
            <div v-else-if="weatherError" class="text-center small opacity-75">No se pudo obtener el clima</div>
            <div v-else-if="weather">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <p class="small mb-0 opacity-75">{{ weather.name }}</p>
                  <p class="display-6 fw-semibold mb-0">{{ Math.round(weather.main.temp) }}°C</p>
                  <p class="small text-capitalize opacity-75 mb-0">{{ weather.weather[0].description }}</p>
                </div>
                <img alt="" :src="`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`" width="64" />
              </div>
            </div>
          </div>
        </article>

      </aside>
    </div>

  </div>
</template>

<script>
import { useDashboardStore } from '../stores/dashboardStore'
import { usePosStore } from '../../pos/stores/posStoreSimple'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Tooltip, Legend, Title,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, Title)

export default {
  name: 'DashboardView',
  components: { Bar },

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
      { label: 'Consolas activas',   value: store.stats.consolasActivas },
      { label: 'Rentas hoy',         value: store.stats.rentasHoy },
      { label: 'Clientes hoy',       value: store.stats.clientesHoy },
      { label: 'Productos vendidos', value: store.stats.productosVendidos },
    ])

    // Los endpoints devuelven { labels, datasets, detalle } en formato Chart.js
    // Solo aplicamos colores encima
    const DS_COLORS = ['#b83d27', '#929298', '#6f6f75']

    const chartVentas = computed(() => {
      const raw = store.ventasSemana
      if (!raw?.labels) return { labels: [], datasets: [] }
      return {
        labels: raw.labels,
        datasets: (raw.datasets ?? []).map((ds, i) => ({
          ...ds,
          backgroundColor: DS_COLORS[i % DS_COLORS.length],
          borderWidth: 0,
          borderRadius: 4,
          maxBarThickness: 48,
        })),
      }
    })

    const chartConsolas = computed(() => {
      const raw = store.consolasTop
      if (!raw?.labels) return { labels: [], datasets: [] }
      return {
        labels: raw.labels,
        datasets: [{
          ...(raw.datasets?.[0] ?? {}),
          backgroundColor: '#929298',
          borderWidth: 0,
          borderRadius: 4,
          maxBarThickness: 16,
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
        x: { grid: { color: '#2a2a2c' }, ticks: { color: '#b0b0b5', font: { size: 12 } } },
        y: { grid: { color: '#2a2a2c' }, ticks: { color: '#b0b0b5', font: { size: 12 } } },
      },
    }

    const chartOptionsConsolas = {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: '#2a2a2c' }, ticks: { color: '#b0b0b5', precision: 0, font: { size: 12 } } },
        y: { grid: { display: false }, ticks: { color: '#ededed', font: { size: 12 } } },
      },
    }

    return {
      store, pos, stats, tick,
      chartVentas, chartConsolas, chartOptions, chartOptionsConsolas,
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
.fecha { display: block; color: var(--nx-text-2); }
.fecha::first-letter { text-transform: uppercase; }
.dark-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
}
.cifras { display: flex; flex-wrap: wrap; gap: 16px 48px; margin: 0; padding-block: 20px; border-block: 1px solid var(--nx-line); }
.cifras dt { font-weight: 400; color: var(--nx-text-2); }
.cifras dd { margin: 0; font-size: 2rem; font-weight: 600; font-stretch: 78%; line-height: 1.1; font-variant-numeric: tabular-nums; }

.rentas-table {
  --bs-table-bg: transparent;
  --bs-table-color: var(--nx-text);
  --bs-table-border-color: var(--nx-line);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: var(--nx-text);
}
.dash-th {
  padding: 0.75rem 1rem;
  font-size: 0.75rem; font-weight: 600;
 
  color: var(--nx-text-2);
  background: var(--nx-raised) !important;
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}
.dash-td {
  padding: 0.8rem 1rem;
  border-color: var(--nx-line) !important;
  white-space: nowrap;
}
.dash-row { transition: background 0.15s; }
.dash-row:hover {
  background: var(--nx-raised) !important;
}

/* Timer badge */
.timer-badge {
  font-variant-numeric: tabular-nums;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--nx-ok);
  background: var(--nx-ok-soft);
  border: 1px solid var(--nx-ok-line);
  border-radius: 0.4rem;
  padding: 0.15rem 0.5rem;
}
.timer-badge.timer-warn {
  color: var(--nx-text);
  background: var(--nx-raised);
  border-color: var(--nx-line);
}
.timer-badge.timer-done {
  color: var(--nx-danger);
  background: var(--nx-danger-soft);
  border-color: var(--nx-danger-line);
}

.badge-activas {
  padding: 0.2rem 0.65rem;
  background: var(--nx-ok-soft);
  border: 1px solid var(--nx-ok-line);
  border-radius: 2rem;
  font-size: 0.75rem; font-weight: 600;
  color: var(--nx-ok);
}

/* Chart empty state */
.chart-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 140px;
}
</style>
