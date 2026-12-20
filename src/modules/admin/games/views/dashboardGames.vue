<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Juegos
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Catálogo de juegos para renta</p>
      </div>

      <div class="d-flex align-items-center gap-2 flex-wrap">
        <nav class="d-flex gap-2 flex-wrap">
          <button
            v-for="f in filtros"
            :key="f.value"
            class="nx-filter"
            :aria-pressed="store.filtroActivo === f.value"
            @click="store.setFiltro(f.value)"
          >
            {{ f.label }}
          </button>
        </nav>
        <button
          class="btn btn-sm fw-semibold text-white rounded-3 d-flex align-items-center gap-2"
          style="background-color: var(--nx-accent)"
          @click="store.abrirModal()"
        >
          <font-awesome-icon icon="plus" />
          Agregar juego
        </button>
      </div>
    </header>

    <!-- Layout -->
    <div class="row g-4">

      <!-- Grid juegos -->
      <section class="col-12 col-xl-9">

        <!-- Skeleton -->
        <div v-if="store.isLoading" class="row g-3">
          <div v-for="n in 6" :key="n" class="col-12 col-sm-6 col-lg-4">
            <div class="rounded-4 p-4" style="height: 210px; background: var(--nx-card); border: 1px solid var(--nx-line)">
              <div class="skeleton" style="height: 12px; width: 60%; margin-bottom: 12px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 40%; margin-bottom: 20px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 80%; margin-bottom: 8px; border-radius: 6px" />
              <div class="skeleton" style="height: 10px; width: 55%; border-radius: 6px" />
            </div>
          </div>
        </div>

        <transition-group v-else tag="div" class="row g-3" name="card-list">
          <div v-for="juego in store.juegosFiltrados" :key="juego.id" class="col-12 col-sm-6 col-lg-4">
            <article class="rounded-4 overflow-hidden h-100 card-juego"
                     style="background: var(--nx-card); border: 1px solid var(--nx-line)">
              <div class="p-4">
                <header class="d-flex align-items-start justify-content-between mb-3">
                  <div class="d-flex align-items-center gap-3">
                    <div class="rounded-3 d-flex align-items-center justify-content-center"
                         :style="{
                           backgroundColor: juego.disponible ? 'var(--nx-ok-soft)' : 'var(--nx-danger-soft)',
                           width: '48px', height: '48px', flexShrink: 0
                         }">
                      <font-awesome-icon
                        :icon="iconoConsola(juego.consola)"
                        :style="{ color: juego.disponible ? 'var(--nx-ok)' : 'var(--nx-danger)' }" />
                    </div>
                    <div>
                      <h3 class="fw-semibold small mb-0 lh-sm" style="color: var(--nx-text)">{{ juego.nombre }}</h3>
                      <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">{{ juego.consola }}</p>
                    </div>
                  </div>
                  <span class="badge rounded-pill small fw-semibold"
                        :style="{
                          backgroundColor: juego.disponible ? 'var(--nx-ok-soft)' : 'var(--nx-danger-soft)',
                          color: juego.disponible ? 'var(--nx-ok)' : 'var(--nx-danger)'
                        }">
                    {{ juego.disponible ? 'Disponible' : 'Ocupado' }}
                  </span>
                </header>

                <section class="d-flex flex-column gap-2 mb-3 small">
                  <div class="d-flex justify-content-between">
                    <span style="color: var(--nx-muted)">Género</span>
                    <span class="fw-semibold text-capitalize" style="color: var(--nx-text)">{{ juego.genero }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span style="color: var(--nx-muted)">Rentas hoy</span>
                    <span class="fw-semibold" style="color: var(--nx-text)">{{ juego.rentasHoy }}</span>
                  </div>
                  <div class="progress mt-1" style="height: 5px; background: var(--nx-raised)">
                    <div class="progress-bar"
                         :style="{
                           width: Math.min((juego.rentasHoy / 10) * 100, 100) + '%',
                           backgroundColor: juego.disponible ? 'var(--nx-accent)' : 'var(--nx-danger)'
                         }" />
                  </div>
                </section>

                <footer class="d-flex gap-2 pt-3" style="border-top: 1px solid var(--nx-line)">
                  <button
                    class="btn btn-sm fw-semibold px-3 rounded-3"
                    :style="{
                      backgroundColor: juego.disponible ? 'var(--nx-danger-soft)' : 'var(--nx-ok-soft)',
                      color: juego.disponible ? 'var(--nx-danger)' : 'var(--nx-ok)',
                      border: juego.disponible ? '1px solid var(--nx-danger-line)' : '1px solid var(--nx-ok-line)'
                    }"
                    :title="juego.disponible ? 'Marcar como ocupado' : 'Marcar como disponible'"
                    @click="store.toggleDisponibilidad(juego.id)"
                  >
                    <font-awesome-icon :icon="juego.disponible ? 'toggle-on' : 'toggle-off'" />
                  </button>
                  <button
                    class="btn btn-sm fw-semibold px-3 rounded-3"
                    style="background: var(--nx-danger-soft); color: var(--nx-danger); border: 1px solid var(--nx-danger-line)"
                    title="Eliminar juego"
                    @click="confirmarEliminar(juego)"
                  >
                    <font-awesome-icon icon="trash" />
                  </button>
                </footer>
              </div>
            </article>
          </div>
        </transition-group>

        <!-- Estado vacío -->
        <div v-if="!store.isLoading && store.juegosFiltrados.length === 0"
             class="rounded-4 p-5 text-center"
             style="background: var(--nx-card); border: 1px solid var(--nx-line)">
          <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
               style="width: 60px; height: 60px; background: var(--nx-raised)">
            <font-awesome-icon icon="compact-disc" style="color: var(--nx-text); font-size: 1.5rem" />
          </div>
          <p class="small mb-1 fw-semibold" style="color: var(--nx-text-2)">Sin juegos en este filtro</p>
          <p class="mb-3" style="font-size: 0.75rem; color: var(--nx-muted)">
            Agrega un nuevo juego o cambia el filtro activo
          </p>
          <button class="btn btn-sm fw-semibold text-white rounded-3" style="background-color: var(--nx-accent)"
                  @click="store.abrirModal()">
            <font-awesome-icon icon="plus" class="me-1" />
            Agregar juego
          </button>
        </div>
      </section>

      <!-- Aside -->
      <aside class="col-12 col-xl-3 d-flex flex-column gap-3">
        <article class="rounded-4 p-4"
                 style="background: var(--nx-card); border: 1px solid var(--nx-line);">
          <header class="mb-3">
            <h3 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Resumen</h3>
            <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">Estado actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Total juegos</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-text)">{{ store.resumen.total }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Disponibles</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-ok)">{{ store.resumen.disponibles }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Ocupados</span>
              <span class="fw-semibold fs-5" style="color: var(--nx-danger)">{{ store.resumen.ocupados }}</span>
            </div>
          </div>
        </article>

        <article class="rounded-4 p-4" style="background: var(--nx-card); border: 1px solid var(--nx-line)">
          <header class="mb-3">
            <h3 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Por consola</h3>
            <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">Distribución actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div v-for="(cantidad, consola) in porConsola" :key="consola"
                 class="d-flex align-items-center justify-content-between">
              <span class="small me-2 text-truncate" style="color: var(--nx-text-2)">{{ consola }}</span>
              <span class="badge rounded-pill fw-semibold"
                    style="background: var(--nx-raised); color: var(--nx-text); min-width: 28px">
                {{ cantidad }}
              </span>
            </div>
            <p v-if="Object.keys(porConsola).length === 0" class="small mb-0" style="color: var(--nx-muted)">
              Sin datos
            </p>
          </div>
        </article>
      </aside>
    </div>

    <modal-games />

    <!-- Modal confirmar eliminar -->
    <teleport to="body">
      <transition name="fade">
        <div v-if="juegoAEliminar" class="modal-backdrop-custom" @click.self="juegoAEliminar = null">
          <div class="rounded-4 p-4" style="max-width: 360px; width: 100%; background: var(--nx-card); border: 1px solid var(--nx-line)">
            <div class="text-center mb-3">
              <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                   style="width: 56px; height: 56px; background: var(--nx-danger-soft)">
                <font-awesome-icon icon="trash" style="color: var(--nx-danger); font-size: 1.25rem" />
              </div>
              <h5 class="fw-semibold mb-1" style="color: var(--nx-text)">¿Eliminar juego?</h5>
              <p class="small mb-0" style="color: var(--nx-muted)">
                <strong style="color: var(--nx-text)">{{ juegoAEliminar?.nombre }}</strong>
                será eliminado del catálogo. Esta acción no se puede deshacer.
              </p>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-sm fw-semibold flex-grow-1 rounded-3"
                      style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
                      @click="juegoAEliminar = null">
                Cancelar
              </button>
              <button class="btn btn-sm fw-semibold text-white flex-grow-1 rounded-3"
                      style="background-color: var(--nx-danger); border: none"
                      @click="eliminar()">
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>

  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useJuegosStore } from '../store/games'
import modalGames from '../components/modalGames.vue'

export default {
  name: 'JuegosView',
  components: { modalGames },
  setup() {
    const store = useJuegosStore()
    onMounted(() => store.fetchJuegos())
    return { store }
  },
  data() {
    return {
      juegoAEliminar: null,
      filtros: [
        { label: 'Todos',       value: 'todos',      color: 'var(--nx-text)' },
        { label: 'Disponibles', value: 'disponible', color: 'var(--nx-ok)' },
        { label: 'Ocupados',    value: 'ocupado',    color: 'var(--nx-danger)' },
      ],
    }
  },
  computed: {
    porConsola() {
      return this.store.juegos.reduce((acc, j) => {
        acc[j.consola] = (acc[j.consola] ?? 0) + 1
        return acc
      }, {})
    },
  },
  methods: {
    iconoConsola(consola) {
      const mapa = {
        'PlayStation 5': ['fab', 'playstation'],
        'PlayStation 4': ['fab', 'playstation'],
        'Xbox Series X': ['fab', 'xbox'],
        'Xbox One':      ['fab', 'xbox'],
        'Nintendo Switch': 'gamepad',
        PC: 'desktop',
      }
      return mapa[consola] ?? 'gamepad'
    },
    confirmarEliminar(juego) { this.juegoAEliminar = juego },
    eliminar() {
      if (this.juegoAEliminar) {
        this.store.eliminarJuego(this.juegoAEliminar.id)
        this.juegoAEliminar = null
      }
    },
  },
}
</script>

<style scoped>
.card-juego {
  transition: transform 0.2s, border-color 0.2s;
}
.card-juego:hover {
 
  border-color: var(--nx-line) !important;
}
.card-list-enter-active, .card-list-leave-active { transition: background-color 0.3s, border-color 0.3s, color 0.3s, opacity 0.3s; }
.card-list-enter-from, .card-list-leave-to { opacity: 0; transform: translateY(12px); }
.modal-backdrop-custom {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.68);
  z-index: 1060;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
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
