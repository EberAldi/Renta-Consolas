<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="gamepad" class="text-white small" />
          </div>
          Consolas
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Estado actual del inventario</p>
      </div>

      <div class="d-flex align-items-center gap-3 flex-wrap">
        <nav class="d-flex gap-2 flex-wrap">
          <button
            v-for="filtro in filtros"
            :key="filtro.value"
            class="btn btn-sm fw-semibold rounded-3"
            :style="store.filtroActivo === filtro.value
              ? { backgroundColor: filtro.color, borderColor: filtro.color, color: '#0d0d1a' }
              : { background: 'rgba(255,255,255,0.05)', borderColor: filtro.color, color: filtro.color }"
            @click="store.setFiltro(filtro.value)"
          >
            {{ filtro.label }}
          </button>
        </nav>
        <button
          v-if="isAdmin"
          class="btn btn-sm fw-bold text-white d-flex align-items-center gap-2 rounded-3"
          style="background-color: #685aff; padding: 0.45rem 1rem"
          @click="store.abrirModal()"
        >
          <font-awesome-icon icon="plus" />
          Nueva consola
        </button>
      </div>
    </header>

    <!-- Layout -->
    <div class="row g-4">

      <!-- Grid consolas -->
      <section class="col-12 col-xl-9">

        <!-- Skeleton -->
        <div v-if="store.isLoading" class="row g-3">
          <div v-for="n in 6" :key="n" class="col-12 col-sm-6 col-lg-4">
            <div class="rounded-4 p-4" style="height: 200px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
              <div class="skeleton" style="height: 12px; width: 60%; margin-bottom: 12px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 40%; margin-bottom: 20px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 80%; margin-bottom: 8px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 55%; border-radius: 6px" />
            </div>
          </div>
        </div>

        <div v-else class="row g-3">
          <div v-for="consola in store.consolasFiltradas" :key="consola.id" class="col-12 col-sm-6 col-lg-4">
            <article class="rounded-4 overflow-hidden h-100 card-consola"
                     style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
              <div style="height: 4px" :style="{ backgroundColor: store.colorEstado(consola.estado).barra }" />
              <div class="p-4">
                <header class="d-flex align-items-start justify-content-between mb-3">
                  <div class="d-flex align-items-center gap-3">
                    <div class="rounded-3 d-flex align-items-center justify-content-center"
                         :style="{
                           backgroundColor: store.colorEstado(consola.estado).bg,
                           width: '48px', height: '48px', flexShrink: 0
                         }">
                      <font-awesome-icon icon="gamepad"
                        :style="{ color: store.colorEstado(consola.estado).text }" />
                    </div>
                    <div>
                      <h3 class="fw-black small mb-0" style="color: #fff">{{ consola.nombre }}</h3>
                      <p class="mb-0" style="font-size: 0.7rem; color: rgba(255,255,255,0.4)">{{ consola.marca }}</p>
                    </div>
                  </div>
                  <span class="badge rounded-pill small fw-bold text-capitalize"
                        :style="{
                          backgroundColor: store.colorEstado(consola.estado).bg,
                          color: store.colorEstado(consola.estado).text
                        }">
                    {{ consola.estado }}
                  </span>
                </header>

                <section class="d-flex flex-column gap-2 mb-3 small">
                  <div class="d-flex justify-content-between">
                    <span style="color: rgba(255,255,255,0.4)">Controles</span>
                    <span class="fw-semibold" style="color: #fff">{{ consola.controles }} disponibles</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span style="color: rgba(255,255,255,0.4)">Precio/hora</span>
                    <span class="fw-black" style="color: #685aff">${{ consola.precioPorHora }}</span>
                  </div>
                  <div class="progress mt-1" style="height: 5px; background: rgba(255,255,255,0.08)">
                    <div class="progress-bar"
                         :style="{
                           width: Math.min((consola.usoHoy / 240) * 100, 100) + '%',
                           backgroundColor: store.colorEstado(consola.estado).barra
                         }" />
                  </div>
                </section>

                <footer class="d-flex gap-2 pt-3" style="border-top: 1px solid rgba(255,255,255,0.07)">
                  <button
                    v-if="isAdmin"
                    class="btn btn-sm fw-bold"
                    style="background: rgba(104,90,255,0.15); color: #9ccfff; border: 1px solid rgba(104,90,255,0.25); padding: 0.35rem 0.7rem"
                    @click="store.abrirModalEditar(consola)"
                  >
                    <font-awesome-icon icon="pen" />
                  </button>
                  <button
                    class="btn btn-sm flex-grow-1 fw-bold text-white"
                    style="background-color: #685aff"
                    :disabled="consola.estado !== 'disponible'"
                    @click="pos.abrirVenta(consola)"
                  >
                    Rentar
                  </button>
                  <button
                    v-if="isAdmin"
                    class="btn btn-sm fw-bold"
                    style="background: rgba(255,107,107,0.1); color: #ff6b6b; border: 1px solid rgba(255,107,107,0.2); padding: 0.35rem 0.7rem"
                    @click="store.eliminarConsola(consola.id)"
                  >
                    <font-awesome-icon icon="trash" />
                  </button>
                </footer>
              </div>
            </article>
          </div>

          <div v-if="store.consolasFiltradas.length === 0" class="col-12">
            <div class="rounded-4 p-5 text-center small"
                 style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07); color: rgba(255,255,255,0.3)">
              No hay consolas en este estado
            </div>
          </div>
        </div>
      </section>

      <!-- Aside -->
      <aside class="col-12 col-xl-3 d-flex flex-column gap-3">
        <article class="rounded-4 p-4" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(104,90,255,0.3); border-top: 3px solid #685aff">
          <header class="mb-3">
            <h3 class="fw-black fs-6 mb-0" style="color: #fff">Resumen</h3>
            <p class="mb-0" style="font-size: 0.7rem; color: rgba(255,255,255,0.4)">Estado actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Disponibles</span>
              <span class="fw-black fs-5" style="color: #6dffaa">{{ store.resumen.disponibles }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Ocupadas</span>
              <span class="fw-black fs-5" style="color: #ff6b6b">{{ store.resumen.ocupadas }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Mantenimiento</span>
              <span class="fw-black fs-5" style="color: #f0ffc3">{{ store.resumen.mantenimiento }}</span>
            </div>
          </div>
        </article>

      </aside>
    </div>

    <pos-modal />
    <agregar-consola-modal :visible="store.modalVisible" @close="store.cerrarModal()" />
  </div>
</template>

<script>
import { onMounted, computed } from 'vue'
import { useConsolasStore } from '../stores/consolasStore'
import { usePosStore } from '../stores/posStore'
import { useAuthStore } from '../../../login/store/authStore'
import PosModal from '../components/posModal.vue'
import AgregarConsolaModal from '../components/AgregarConsolaModal.vue'

export default {
  name: 'ConsolasView',
  components: { PosModal, AgregarConsolaModal },
  setup() {
    const store   = useConsolasStore()
    const pos     = usePosStore()
    const auth    = useAuthStore()
    const isAdmin = computed(() => auth.user?.role === 'admin')
    onMounted(() => store.fetchConsolas())
    return { store, pos, isAdmin }
  },
  data() {
    return {
      filtros: [
        { label: 'Todas',         value: 'todas',         color: '#685aff' },
        { label: 'Disponibles',   value: 'disponible',    color: '#6dffaa' },
        { label: 'Ocupadas',      value: 'ocupada',       color: '#ff6b6b' },
        { label: 'Mantenimiento', value: 'mantenimiento', color: '#f0ffc3' },
      ],
    }
  },
}
</script>

<style scoped>
.card-consola {
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}
.card-consola:hover {
  transform: translateY(-3px);
  border-color: rgba(104,90,255,0.4) !important;
  box-shadow: 0 8px 28px rgba(104,90,255,0.15);
}
.skeleton {
  background: linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.06) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
