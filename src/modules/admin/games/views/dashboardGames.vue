<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="compact-disc" class="text-white small" />
          </div>
          Juegos
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Catálogo de juegos para renta</p>
      </div>

      <div class="d-flex align-items-center gap-2 flex-wrap">
        <nav class="d-flex gap-2 flex-wrap">
          <button
            v-for="f in filtros"
            :key="f.value"
            class="btn btn-sm fw-semibold rounded-3"
            :style="store.filtroActivo === f.value
              ? { backgroundColor: f.color, borderColor: f.color, color: '#0d0d1a' }
              : { background: 'rgba(255,255,255,0.05)', borderColor: f.color, color: f.color }"
            @click="store.setFiltro(f.value)"
          >
            {{ f.label }}
          </button>
        </nav>
        <button
          class="btn btn-sm fw-bold text-white rounded-3 d-flex align-items-center gap-2"
          style="background-color: #685aff"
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
            <div class="rounded-4 p-4" style="height: 210px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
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
                     style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
              <div style="height: 4px" :style="{ backgroundColor: juego.disponible ? '#6dffaa' : '#ff6b6b' }" />
              <div class="p-4">
                <header class="d-flex align-items-start justify-content-between mb-3">
                  <div class="d-flex align-items-center gap-3">
                    <div class="rounded-3 d-flex align-items-center justify-content-center"
                         :style="{
                           backgroundColor: juego.disponible ? 'rgba(109,255,170,0.12)' : 'rgba(255,107,107,0.12)',
                           width: '48px', height: '48px', flexShrink: 0
                         }">
                      <font-awesome-icon
                        :icon="iconoConsola(juego.consola)"
                        :style="{ color: juego.disponible ? '#6dffaa' : '#ff6b6b' }" />
                    </div>
                    <div>
                      <h3 class="fw-black small mb-0 lh-sm" style="color: #fff">{{ juego.nombre }}</h3>
                      <p class="mb-0" style="font-size: 0.7rem; color: rgba(255,255,255,0.4)">{{ juego.consola }}</p>
                    </div>
                  </div>
                  <span class="badge rounded-pill small fw-bold"
                        :style="{
                          backgroundColor: juego.disponible ? 'rgba(109,255,170,0.15)' : 'rgba(255,107,107,0.15)',
                          color: juego.disponible ? '#6dffaa' : '#ff6b6b'
                        }">
                    {{ juego.disponible ? 'Disponible' : 'Ocupado' }}
                  </span>
                </header>

                <section class="d-flex flex-column gap-2 mb-3 small">
                  <div class="d-flex justify-content-between">
                    <span style="color: rgba(255,255,255,0.4)">Género</span>
                    <span class="fw-semibold text-capitalize" style="color: #fff">{{ juego.genero }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span style="color: rgba(255,255,255,0.4)">Rentas hoy</span>
                    <span class="fw-semibold" style="color: #fff">{{ juego.rentasHoy }}</span>
                  </div>
                  <div class="progress mt-1" style="height: 5px; background: rgba(255,255,255,0.08)">
                    <div class="progress-bar"
                         :style="{
                           width: Math.min((juego.rentasHoy / 10) * 100, 100) + '%',
                           backgroundColor: juego.disponible ? '#685aff' : '#ff6b6b'
                         }" />
                  </div>
                </section>

                <footer class="d-flex gap-2 pt-3" style="border-top: 1px solid rgba(255,255,255,0.07)">
                  <button
                    class="btn btn-sm fw-semibold px-3 rounded-3"
                    :style="{
                      backgroundColor: juego.disponible ? 'rgba(255,107,107,0.12)' : 'rgba(109,255,170,0.12)',
                      color: juego.disponible ? '#ff6b6b' : '#6dffaa',
                      border: juego.disponible ? '1px solid rgba(255,107,107,0.25)' : '1px solid rgba(109,255,170,0.25)'
                    }"
                    :title="juego.disponible ? 'Marcar como ocupado' : 'Marcar como disponible'"
                    @click="store.toggleDisponibilidad(juego.id)"
                  >
                    <font-awesome-icon :icon="juego.disponible ? 'toggle-on' : 'toggle-off'" />
                  </button>
                  <button
                    class="btn btn-sm fw-semibold px-3 rounded-3"
                    style="background: rgba(255,107,107,0.1); color: #ff6b6b; border: 1px solid rgba(255,107,107,0.2)"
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
             style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07)">
          <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
               style="width: 60px; height: 60px; background: rgba(104,90,255,0.15)">
            <font-awesome-icon icon="compact-disc" style="color: #685aff; font-size: 1.5rem" />
          </div>
          <p class="small mb-1 fw-semibold" style="color: rgba(255,255,255,0.5)">Sin juegos en este filtro</p>
          <p class="mb-3" style="font-size: 0.75rem; color: rgba(255,255,255,0.3)">
            Agrega un nuevo juego o cambia el filtro activo
          </p>
          <button class="btn btn-sm fw-bold text-white rounded-3" style="background-color: #685aff"
                  @click="store.abrirModal()">
            <font-awesome-icon icon="plus" class="me-1" />
            Agregar juego
          </button>
        </div>
      </section>

      <!-- Aside -->
      <aside class="col-12 col-xl-3 d-flex flex-column gap-3">
        <article class="rounded-4 p-4"
                 style="background: rgba(255,255,255,0.03); border: 1px solid rgba(104,90,255,0.3); border-top: 3px solid #685aff">
          <header class="mb-3">
            <h3 class="fw-black fs-6 mb-0" style="color: #fff">Resumen</h3>
            <p class="mb-0" style="font-size: 0.7rem; color: rgba(255,255,255,0.4)">Estado actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Total juegos</span>
              <span class="fw-black fs-5" style="color: #685aff">{{ store.resumen.total }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Disponibles</span>
              <span class="fw-black fs-5" style="color: #6dffaa">{{ store.resumen.disponibles }}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between p-3 rounded-3"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Ocupados</span>
              <span class="fw-black fs-5" style="color: #ff6b6b">{{ store.resumen.ocupados }}</span>
            </div>
          </div>
        </article>

        <article class="rounded-4 p-4" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07)">
          <header class="mb-3">
            <h3 class="fw-black fs-6 mb-0" style="color: #fff">Por consola</h3>
            <p class="mb-0" style="font-size: 0.7rem; color: rgba(255,255,255,0.4)">Distribución actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div v-for="(cantidad, consola) in porConsola" :key="consola"
                 class="d-flex align-items-center justify-content-between">
              <span class="small me-2 text-truncate" style="color: rgba(255,255,255,0.5)">{{ consola }}</span>
              <span class="badge rounded-pill fw-bold"
                    style="background: rgba(104,90,255,0.2); color: #9ccfff; min-width: 28px">
                {{ cantidad }}
              </span>
            </div>
            <p v-if="Object.keys(porConsola).length === 0" class="small mb-0" style="color: rgba(255,255,255,0.3)">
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
          <div class="rounded-4 p-4" style="max-width: 360px; width: 100%; background: #12122a; border: 1px solid rgba(104,90,255,0.3)">
            <div class="text-center mb-3">
              <div class="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                   style="width: 56px; height: 56px; background: rgba(255,107,107,0.12)">
                <font-awesome-icon icon="trash" style="color: #ff6b6b; font-size: 1.25rem" />
              </div>
              <h5 class="fw-black mb-1" style="color: #fff">¿Eliminar juego?</h5>
              <p class="small mb-0" style="color: rgba(255,255,255,0.4)">
                <strong style="color: rgba(255,255,255,0.7)">{{ juegoAEliminar?.nombre }}</strong>
                será eliminado del catálogo. Esta acción no se puede deshacer.
              </p>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-sm fw-semibold flex-grow-1 rounded-3"
                      style="background: rgba(104,90,255,0.15); color: #9ccfff; border: 1px solid rgba(104,90,255,0.3)"
                      @click="juegoAEliminar = null">
                Cancelar
              </button>
              <button class="btn btn-sm fw-bold text-white flex-grow-1 rounded-3"
                      style="background-color: #ff6b6b; border: none"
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
        { label: 'Todos',       value: 'todos',      color: '#685aff' },
        { label: 'Disponibles', value: 'disponible', color: '#6dffaa' },
        { label: 'Ocupados',    value: 'ocupado',    color: '#ff6b6b' },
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
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}
.card-juego:hover {
  transform: translateY(-3px);
  border-color: rgba(104,90,255,0.4) !important;
  box-shadow: 0 8px 28px rgba(104,90,255,0.15);
}
.card-list-enter-active, .card-list-leave-active { transition: all 0.3s ease; }
.card-list-enter-from, .card-list-leave-to { opacity: 0; transform: translateY(12px); }
.modal-backdrop-custom {
  position: fixed; inset: 0;
  background: rgba(5,5,15,0.7);
  backdrop-filter: blur(4px);
  z-index: 1060;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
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
