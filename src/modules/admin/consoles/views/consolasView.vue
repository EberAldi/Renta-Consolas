<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Consolas
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Estado actual del inventario</p>
      </div>

      <div class="d-flex align-items-center gap-3 flex-wrap">
        <nav class="d-flex gap-2 flex-wrap">
          <button
            v-for="filtro in filtros"
            :key="filtro.value"
            class="nx-filter"
            :aria-pressed="store.filtroActivo === filtro.value"
            @click="store.setFiltro(filtro.value)"
          >
            {{ filtro.label }}
          </button>
        </nav>
        <button
          v-if="isAdmin"
          class="btn btn-sm fw-semibold text-white d-flex align-items-center gap-2 rounded-3"
          style="background-color: var(--nx-accent); padding: 0.45rem 1rem"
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
            <div class="rounded-4 p-4" style="height: 200px; background: var(--nx-card); border: 1px solid var(--nx-line)">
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
                     style="background: var(--nx-card); border: 1px solid var(--nx-line)">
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
                      <h3 class="fw-semibold small mb-0" style="color: var(--nx-text)">{{ consola.nombre }}</h3>
                      <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">{{ consola.marca }}</p>
                    </div>
                  </div>
                  <span class="badge rounded-pill small fw-semibold text-capitalize"
                        :style="{
                          backgroundColor: store.colorEstado(consola.estado).bg,
                          color: store.colorEstado(consola.estado).text
                        }">
                    {{ consola.estado }}
                  </span>
                </header>

                <section class="d-flex flex-column gap-2 mb-3 small">
                  <div class="d-flex justify-content-between">
                    <span style="color: var(--nx-muted)">Controles</span>
                    <span class="fw-semibold" style="color: var(--nx-text)">{{ consola.controles }} disponibles</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span style="color: var(--nx-muted)">Precio/hora</span>
                    <span class="fw-semibold" style="color: var(--nx-text)">${{ consola.precioPorHora }}</span>
                  </div>
                  <div class="progress mt-1" style="height: 5px; background: var(--nx-raised)">
                    <div class="progress-bar"
                         :style="{
                           width: Math.min((consola.usoHoy / 240) * 100, 100) + '%',
                           backgroundColor: store.colorEstado(consola.estado).barra
                         }" />
                  </div>
                </section>

                <footer class="d-flex gap-2 pt-3" style="border-top: 1px solid var(--nx-line)">
                  <button
                    aria-label="Editar"
                    v-if="isAdmin"
                    class="btn btn-sm fw-semibold"
                    style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line); padding: 0.35rem 0.7rem"
                    @click="store.abrirModalEditar(consola)"
                  >
                    <font-awesome-icon icon="pen" />
                  </button>
                  <button
                    class="btn btn-sm flex-grow-1 fw-semibold text-white"
                    style="background-color: var(--nx-accent)"
                    :disabled="consola.estado !== 'disponible'"
                    @click="pos.abrirVenta(consola)"
                  >
                    Rentar
                  </button>
                  <button
                    aria-label="Eliminar"
                    v-if="isAdmin"
                    class="btn btn-sm fw-semibold"
                    style="background: var(--nx-danger-soft); color: var(--nx-danger); border: 1px solid var(--nx-danger-line); padding: 0.35rem 0.7rem"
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
                 style="background: var(--nx-card); border: 1px solid var(--nx-line); color: var(--nx-muted)">
              No hay consolas en este estado
            </div>
          </div>
        </div>
      </section>

      <!-- Aside -->
      <aside class="col-12 col-xl-3 d-flex flex-column gap-3">
        <article class="rounded-4 p-4" style="background: var(--nx-card); border: 1px solid var(--nx-line);">
          <header class="mb-3">
            <h3 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Resumen</h3>
            <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">Estado actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Disponibles</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-ok)">{{ store.resumen.disponibles }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Ocupadas</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-danger)">{{ store.resumen.ocupadas }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Mantenimiento</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-text)">{{ store.resumen.mantenimiento }}</span>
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
        { label: 'Todas',         value: 'todas',         color: 'var(--nx-text)' },
        { label: 'Disponibles',   value: 'disponible',    color: 'var(--nx-ok)' },
        { label: 'Ocupadas',      value: 'ocupada',       color: 'var(--nx-danger)' },
        { label: 'Mantenimiento', value: 'mantenimiento', color: 'var(--nx-text)' },
      ],
    }
  },
}
</script>

<style scoped>
.card-consola {
  transition: transform 0.2s, border-color 0.2s;
}
.card-consola:hover {
 
  border-color: var(--nx-line) !important;
}
.skeleton {
  background: linear-gradient(90deg, var(--nx-raised) 25%, #2f2f32 50%, var(--nx-raised) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
