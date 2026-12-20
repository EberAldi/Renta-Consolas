<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Sesiones activas
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Monitoreo en tiempo real</p>
      </div>
      <div class="px-3 py-2 rounded-pill fw-semibold small d-flex align-items-center gap-2"
           style="background: var(--nx-ok-soft); border: 1px solid var(--nx-ok-line); color: var(--nx-ok)">
        {{ store.activas.length }} activa{{ store.activas.length !== 1 ? 's' : '' }}
      </div>
    </header>

    <!-- Loading -->
    <div v-if="store.loading" class="text-center py-5" style="color: var(--nx-muted)">
      <div class="spinner-border mb-2" style="color: var(--nx-text); width: 1.5rem; height: 1.5rem;" />
      <p class="small mb-0">Cargando sesiones...</p>
    </div>

    <!-- Empty -->
    <div v-else-if="store.activas.length === 0"
         class="rounded-4 p-5 text-center"
         style="background: var(--nx-card); border: 1px solid var(--nx-line)">
      <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
           style="width: 64px; height: 64px; background: var(--nx-raised)">
        <font-awesome-icon icon="stopwatch" style="color: var(--nx-text); font-size: 1.6rem" />
      </div>
      <p class="fw-semibold mb-1" style="color: var(--nx-muted)">No hay sesiones activas</p>
      <p class="small mb-0" style="color: var(--nx-muted)">Las sesiones aparecerán aquí cuando se inicien</p>
    </div>

    <!-- Grid sesiones -->
    <div v-else class="row g-3">
      <div v-for="sesion in store.activas" :key="sesion.id" class="col-12 col-lg-6">
        <article class="rounded-4 p-4 h-100 sesion-card"
                 style="background: var(--nx-card); border: 1px solid var(--nx-line)">

          <!-- Top -->
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 class="fw-semibold mb-1" style="color: var(--nx-text)">{{ sesion.consola.nombre }}</h5>
              <p class="small mb-0" style="color: var(--nx-muted)">
                {{ sesion.juego?.nombre || 'Sin juego asignado' }}
              </p>
            </div>
            <span class="badge fw-semibold px-3 py-2"
                  style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)">
              Activa
            </span>
          </div>

          <!-- Timer -->
          <div class="mb-3">
            <div class="d-flex justify-content-between mb-2">
              <span class="small" style="color: var(--nx-muted)">Tiempo restante</span>
              <span class="fw-semibold small" style="color: var(--nx-text)">{{ tiempoRestante(sesion) }}</span>
            </div>
            <div class="progress" style="height: 8px; background: var(--nx-raised); border-radius: 4px">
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
              <span style="color: var(--nx-muted)">Inicio</span>
              <span class="fw-semibold" style="color: var(--nx-text)">{{ formatFecha(sesion.inicio) }}</span>
            </div>
            <div class="d-flex justify-content-between">
              <span style="color: var(--nx-muted)">Duración</span>
              <span class="fw-semibold" style="color: var(--nx-text)">{{ sesion.duracionHoras }}h</span>
            </div>
            <div class="d-flex justify-content-between">
              <span style="color: var(--nx-muted)">Precio/hora</span>
              <span class="fw-semibold" style="color: var(--nx-text)">${{ Number(sesion.precioHoraAplicado) }}</span>
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <span style="color: var(--nx-muted)">Pago</span>
              <span v-if="sesion.pagado" class="fw-semibold" style="color: var(--nx-ok)">
                Pagada
              </span>
              <span v-else class="fw-semibold" style="color: var(--nx-text)">
                {{ sesion.rentaPagada > 0 ? `Faltan $${sesion.rentaRestante}` : 'Pendiente' }}
              </span>
            </div>
          </div>

          <!-- Botones -->
          <div class="d-flex gap-2 flex-wrap">
            <button class="btn btn-sm fw-semibold"
                    style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
                    @click="agregarHora(sesion.id)">
              Agregar 1 h
            </button>
            <button class="btn btn-sm fw-semibold"
                    style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
                    @click="abrirPos(sesion)">
              <font-awesome-icon icon="shopping-cart" class="me-1" />
              Venta
            </button>
            <button class="btn btn-sm fw-semibold"
                    style="background: var(--nx-ok-soft); color: var(--nx-ok); border: 1px solid var(--nx-ok-line)"
                    :disabled="sesion.pagado"
                    @click="abrirCobro(sesion)">
              Cobrar
            </button>
            <button class="btn btn-sm fw-semibold"
                    style="background: var(--nx-danger-soft); color: var(--nx-danger); border: 1px solid var(--nx-danger-line)"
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
  transition: transform 0.2s, border-color 0.2s;
}
.sesion-card:hover {
 
  border-color: var(--nx-line) !important;
}
.pulse-dot {
  width: 8px; height: 8px;
  background: var(--nx-ok);
  border-radius: 50%;
  display: inline-block;
}
@keyframes pulse {
}
</style>
