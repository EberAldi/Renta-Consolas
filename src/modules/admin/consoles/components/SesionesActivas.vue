<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="stopwatch" class="text-white small" />
          </div>
          Sesiones activas
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Monitoreo en tiempo real</p>
      </div>
      <div class="px-3 py-2 rounded-pill fw-bold small d-flex align-items-center gap-2"
           style="background: rgba(109,255,170,0.1); border: 1px solid rgba(109,255,170,0.25); color: #6dffaa">
        <span class="pulse-dot" />
        {{ store.activas.length }} activa{{ store.activas.length !== 1 ? 's' : '' }}
      </div>
    </header>

    <!-- Loading -->
    <div v-if="store.loading" class="text-center py-5" style="color: rgba(255,255,255,0.4)">
      <div class="spinner-border mb-2" style="color: #685aff; width: 1.5rem; height: 1.5rem;" />
      <p class="small mb-0">Cargando sesiones...</p>
    </div>

    <!-- Empty -->
    <div v-else-if="store.activas.length === 0"
         class="rounded-4 p-5 text-center"
         style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07)">
      <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
           style="width: 64px; height: 64px; background: rgba(104,90,255,0.1)">
        <font-awesome-icon icon="stopwatch" style="color: rgba(104,90,255,0.5); font-size: 1.6rem" />
      </div>
      <p class="fw-semibold mb-1" style="color: rgba(255,255,255,0.4)">No hay sesiones activas</p>
      <p class="small mb-0" style="color: rgba(255,255,255,0.25)">Las sesiones aparecerán aquí cuando se inicien</p>
    </div>

    <!-- Grid sesiones -->
    <div v-else class="row g-3">
      <div v-for="sesion in store.activas" :key="sesion.id" class="col-12 col-lg-6">
        <article class="rounded-4 p-4 h-100 sesion-card"
                 style="background: rgba(255,255,255,0.03); border: 1px solid rgba(104,90,255,0.2)">

          <!-- Top -->
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 class="fw-black mb-1" style="color: #fff">{{ sesion.consola.nombre }}</h5>
              <p class="small mb-0" style="color: rgba(255,255,255,0.4)">
                {{ sesion.juego?.nombre || 'Sin juego asignado' }}
              </p>
            </div>
            <span class="badge fw-bold px-3 py-2"
                  style="background: rgba(240,255,195,0.12); color: #f0ffc3; border: 1px solid rgba(240,255,195,0.2)">
              Activa
            </span>
          </div>

          <!-- Timer -->
          <div class="mb-3">
            <div class="d-flex justify-content-between mb-2">
              <span class="small" style="color: rgba(255,255,255,0.4)">Tiempo restante</span>
              <span class="fw-black small" style="color: #9ccfff">{{ tiempoRestante(sesion) }}</span>
            </div>
            <div class="progress" style="height: 8px; background: rgba(255,255,255,0.08); border-radius: 4px">
              <div class="progress-bar"
                   :style="{
                     width: porcentajeRestante(sesion) + '%',
                     background: store.colorRestante(sesion),
                     borderRadius: '4px'
                   }" />
            </div>
          </div>

          <!-- Info -->
          <div class="d-flex flex-column gap-2 small mb-4">
            <div class="d-flex justify-content-between">
              <span style="color: rgba(255,255,255,0.4)">Inicio</span>
              <span class="fw-semibold" style="color: #fff">{{ formatFecha(sesion.inicio) }}</span>
            </div>
            <div class="d-flex justify-content-between">
              <span style="color: rgba(255,255,255,0.4)">Duración</span>
              <span class="fw-semibold" style="color: #fff">{{ sesion.duracionHoras }}h</span>
            </div>
            <div class="d-flex justify-content-between">
              <span style="color: rgba(255,255,255,0.4)">Precio/hora</span>
              <span class="fw-semibold" style="color: #685aff">${{ sesion.consola.precioPorHora }}</span>
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <span style="color: rgba(255,255,255,0.4)">Pago</span>
              <span v-if="sesion.pagado" class="fw-bold" style="color: #6dffaa">
                ✓ Pagada
              </span>
              <span v-else class="fw-bold" style="color: #f0ffc3">
                Pendiente
              </span>
            </div>
          </div>

          <!-- Botones -->
          <div class="d-flex gap-2 flex-wrap">
            <button class="btn btn-sm fw-bold"
                    style="background: rgba(156,207,255,0.1); color: #9ccfff; border: 1px solid rgba(156,207,255,0.25)"
                    @click="agregarHora(sesion.id)">
              <font-awesome-icon icon="plus" class="me-1" />
              +1h
            </button>
            <button class="btn btn-sm fw-bold"
                    style="background: rgba(240,255,195,0.1); color: #f0ffc3; border: 1px solid rgba(240,255,195,0.25)"
                    @click="abrirPos(sesion)">
              <font-awesome-icon icon="shopping-cart" class="me-1" />
              Venta
            </button>
            <button class="btn btn-sm fw-bold"
                    style="background: rgba(109,255,170,0.12); color: #6dffaa; border: 1px solid rgba(109,255,170,0.25)"
                    @click="abrirCobro(sesion)">
              Cobrar
            </button>
            <button class="btn btn-sm fw-bold"
                    style="background: rgba(255,107,107,0.1); color: #ff6b6b; border: 1px solid rgba(255,107,107,0.25)"
                    @click="finalizar(sesion.id)">
              Finalizar
            </button>
          </div>
        </article>
      </div>
    </div>

  </div>

  <SesionCobro
    v-if="sesionCobro"
    :sesion="sesionCobro"
    @close="sesionCobro = null"
    @pagado="onPagado"
  />
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useSesionesStore } from '../stores/sesionesStore'
import { usePosStore } from '../../pos/stores/posStoreSimple'
import SesionCobro from './SesionCobro.vue'

const store = useSesionesStore()
const pos = usePosStore()
const sesionCobro = ref(null)
let intervalTimer = null

onMounted(async () => {
  await store.obtenerActivas()
  store.iniciarAutoRefresh()
  intervalTimer = setInterval(() => {
    store.activas = [...store.activas]
  }, 1000)
})

onUnmounted(() => {
  store.detenerAutoRefresh()
  clearInterval(intervalTimer)
})

function abrirCobro(sesion) { sesionCobro.value = sesion }
function abrirPos(sesion) {
  pos.abrirVenta({ id: sesion.id, nombre: sesion.consola.nombre })
}
function tiempoRestante(sesion) { return store.tiempoRestante(sesion) }
function porcentajeRestante(sesion) { return store.porcentajeRestante(sesion) }
async function agregarHora(id) { await store.agregarHora(id) }
async function finalizar(id) { await store.finalizarSesion(id) }
function formatFecha(fecha) { return new Date(fecha).toLocaleTimeString() }
function onPagado() {
  sesionCobro.value = null
  store.obtenerActivas()
}
</script>

<style scoped>
.sesion-card {
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}
.sesion-card:hover {
  transform: translateY(-2px);
  border-color: rgba(104,90,255,0.4) !important;
  box-shadow: 0 8px 28px rgba(104,90,255,0.12);
}
.pulse-dot {
  width: 8px; height: 8px;
  background: #6dffaa;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 0 0 rgba(109,255,170,0.4);
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(109,255,170,0.4); }
  50%       { box-shadow: 0 0 0 6px rgba(109,255,170,0); }
}
</style>
