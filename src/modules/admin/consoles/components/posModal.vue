<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="pos.modalAbierto"
        class="modal-backdrop d-flex align-items-center justify-content-center p-3"
        @click.self="pos.cerrarVenta()"
      >
        <div class="modal-box rounded-4 overflow-hidden d-flex flex-column">

          <!-- Header -->
          <header
            class="d-flex align-items-center justify-content-between px-4 py-3 flex-shrink-0"
            style="background: var(--nx-card); border-bottom: 1px solid var(--nx-line)"
          >
            <div class="d-flex align-items-center gap-3">
              <div
                class="rounded-3 d-flex align-items-center justify-content-center"
                style="width: 40px; height: 40px; flex-shrink: 0"
              >
                <font-awesome-icon icon="gamepad" style="color: var(--nx-text)" />
              </div>
              <div>
                <p class="fw-semibold text-white mb-0 small">{{ pos.ventaActiva?.nombre }}</p>
                <p class="mb-0 text-white" style="font-size: 0.75rem; opacity: 0.8">
                  {{ pos.ventaActiva?.marca }} · ${{ pos.ventaActiva?.precioPorHora }}/hr
                </p>
              </div>
            </div>
            <button
              class="btn btn-sm text-white"
              style="background: var(--nx-raised)"
              @click="pos.cerrarVenta()"
            >
              <font-awesome-icon icon="times" />
            </button>
          </header>

          <!-- Body -->
          <div class="d-flex flex-column flex-lg-row overflow-hidden flex-grow-1">

            <!-- Izquierda: consola + juegos + menú -->
            <div class="d-flex flex-column overflow-auto p-4 gap-4" style="flex: 1; min-width: 0">

              <!-- ─── CARRUSEL DE JUEGOS ─── -->
              <div>
                <p class="small fw-semibold text-body-secondary mb-2" style="">
                  Juegos disponibles
                </p>

                <!-- Tabs por plataforma/género -->
                <div class="d-flex gap-2 mb-3 flex-wrap">
                  <button
                    v-for="tab in juegosTabs"
                    :key="tab.value"
                    class="btn btn-sm rounded-pill fw-semibold"
                    :class="juegoTabActivo === tab.value ? 'text-white' : 'text-body-secondary'"
                    :style="juegoTabActivo === tab.value
                      ? { backgroundColor: 'var(--nx-accent)' }
                      : { backgroundColor: 'var(--nx-raised)' }"
                    @click="juegoTabActivo = tab.value"
                  >
                    {{ tab.label }}
                  </button>
                </div>

                <!-- Carrusel -->
                <div class="carrusel-wrapper position-relative">
                  <!-- Flecha izq -->
                  <button
                    v-if="puedeScrollIzq"
                    class="carrusel-arrow carrusel-arrow-left"
                    @click="scrollCarrusel(-1)"
                  >‹</button>

                  <div class="carrusel-track" ref="carruselRef">
                    <div
                      v-for="juego in juegosFiltrados"
                      :key="juego.id"
                      class="juego-card"
                      :class="{ 'juego-card-selected': juegoSeleccionado?.id === juego.id }"
                      @click="seleccionarJuego(juego)"
                    >
                      <!-- Portada con gradiente de color de marca -->
                      <div
                        class="juego-cover d-flex align-items-center justify-content-center"
                        style="background: var(--nx-raised)"
                      >
                        <font-awesome-icon icon="compact-disc" style="font-size: 1.5rem; color: var(--nx-muted)" />
                        <div v-if="juegoSeleccionado?.id === juego.id" class="juego-check"><font-awesome-icon icon="check" /></div>
                      </div>
                      <div class="juego-info">
                        <p class="mb-0 fw-semibold text-body" style="font-size: 0.75rem; line-height: 1.2">{{ juego.nombre }}</p>
                        <p class="mb-0 text-body-secondary" style="font-size: 0.75rem">{{ juego.genero }}</p>
                      </div>
                    </div>
                  </div>

                  <!-- Flecha der -->
                  <button
                    v-if="puedeScrollDer"
                    class="carrusel-arrow carrusel-arrow-right"
                    @click="scrollCarrusel(1)"
                  >›</button>
                </div>

                <!-- Juego seleccionado info -->
                <Transition name="fade">
                  <div
                    v-if="juegoSeleccionado"
                    class="mt-2 px-3 py-2 rounded-3 d-flex align-items-center gap-3"
                    style="background: var(--nx-raised); border: 1.5px solid var(--nx-line)"
                  >
                    <div class="flex-grow-1">
                      <p class="mb-0 fw-semibold text-body" style="font-size: 0.75rem">{{ juegoSeleccionado.nombre }}</p>
                      <p class="mb-0 text-body-secondary" style="font-size: 0.75rem">{{ juegoSeleccionado.descripcion }}</p>
                    </div>
                    <button
                      class="btn btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center flex-shrink-0"
                      style="width: 24px; height: 24px; background: var(--nx-raised); color: var(--nx-text); font-size: 0.8rem"
                      @click="juegoSeleccionado = null"
                     aria-label="Quitar"><font-awesome-icon icon="xmark" /></button>
                  </div>
                </Transition>
              </div>

              <!-- Duración -->
              <div>
                <p class="small fw-semibold text-body-secondary mb-2" style="">
                  Duración de renta
                </p>
                <div class="d-flex gap-2 flex-wrap">
                  <button
                    v-for="h in [1, 2, 3, 4]"
                    :key="h"
                    class="btn btn-sm fw-semibold rounded-3"
                    :class="duracion === h ? 'text-white' : 'btn-outline-secondary'"
                    :style="duracion === h ? { backgroundColor: 'var(--nx-accent)', borderColor: 'var(--nx-control-line)' } : {}"
                    @click="duracion = h"
                  >
                    {{ h }}h por ${{ pos.ventaActiva?.precioPorHora * h }}
                  </button>
                </div>
              </div>

              <!-- Menú extras -->
              <div>
                <p class="small fw-semibold text-body-secondary mb-2" style="">
                  Menú
                </p>
                <div class="d-flex gap-2 mb-3 flex-wrap">
                  <button
                    v-for="cat in categorias"
                    :key="cat.value"
                    class="btn btn-sm rounded-pill fw-semibold"
                    :class="categoriaActiva === cat.value ? 'text-white' : 'text-body-secondary'"
                    :style="categoriaActiva === cat.value
                      ? { backgroundColor: 'var(--nx-accent)' }
                      : { backgroundColor: 'var(--nx-raised)' }"
                    @click="categoriaActiva = cat.value"
                  >
                    {{ cat.label }}
                  </button>
                </div>
                <div class="row g-2">
                  <div v-for="item in menuFiltrado" :key="item.id" class="col-6">
                    <div
                      class="rounded-3 p-3 d-flex align-items-center justify-content-between menu-item"
                      :class="pos.itemEnCarrito(item.id) ? 'menu-item-active' : ''"
                    >
                      <div class="d-flex align-items-center gap-2">
                        <div>
                          <p class="mb-0 fw-semibold text-body" style="font-size: 0.75rem; line-height: 1.2">{{ item.nombre }}</p>
                          <p class="mb-0 fw-semibold" style="font-size: 0.75rem; color: var(--nx-text)">${{ item.precio }}</p>
                        </div>
                      </div>
                      <div v-if="pos.itemEnCarrito(item.id)" class="d-flex align-items-center gap-1">
                        <button
                          class="btn-contador"
                          @click="pos.quitarItem(item.id)"
                        >−</button>
                        <span class="fw-semibold small">{{ pos.itemEnCarrito(item.id).cantidad }}</span>
                        <button
                          class="btn-contador"
                          @click="pos.agregarItem(item)"
                        >+</button>
                      </div>
                      <button
                        v-else
                        class="btn-agregar"
                        @click="pos.agregarItem(item)"
                      >+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Derecha: ticket -->
            <div
              class="d-flex flex-column flex-shrink-0"
              style="width: 260px; border-left: 1px solid var(--nx-line); background: var(--nx-raised)"
            >
              <div class="px-4 py-3 border-bottom">
                <p class="fw-semibold text-body small mb-0">
                  <font-awesome-icon icon="receipt" class="me-2" style="color: var(--nx-text)" />
                  Ticket
                </p>
              </div>

              <div class="flex-grow-1 overflow-auto px-4 py-3 d-flex flex-column gap-2">
                <!-- Renta -->
                <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
                  <div>
                    <p class="mb-0 small fw-semibold text-body">{{ pos.ventaActiva?.nombre }}</p>
                    <p class="mb-0 text-body-secondary" style="font-size: 0.75rem">{{ duracion }}h de renta</p>
                  </div>
                  <span class="fw-semibold small" style="color: var(--nx-text)">
                    ${{ pos.ventaActiva?.precioPorHora * duracion }}
                  </span>
                </div>

                <!-- Juego seleccionado en ticket -->
                <div v-if="juegoSeleccionado" class="d-flex justify-content-between align-items-center py-1 border-bottom">
                  <div class="d-flex align-items-center gap-2">
                    <p class="mb-0 small text-body" style="font-size: 0.75rem">{{ juegoSeleccionado.nombre }}</p>
                  </div>
                  <span class="small text-body-secondary">incluido</span>
                </div>

                <!-- Extras carrito -->
                <div
                  v-for="item in pos.carrito"
                  :key="item.id"
                  class="d-flex justify-content-between align-items-center"
                >
                  <div class="d-flex align-items-center gap-2">
                    <div>
                      <p class="mb-0 small text-body" style="font-size: 0.75rem">{{ item.nombre }}</p>
                      <p class="mb-0 text-body-secondary" style="font-size: 0.75rem">x{{ item.cantidad }}</p>
                    </div>
                  </div>
                  <span class="small fw-semibold text-body">${{ item.precio * item.cantidad }}</span>
                </div>

                <p
                  v-if="pos.carrito.length === 0 && !juegoSeleccionado"
                  class="text-body-secondary text-center mt-3"
                  style="font-size: 0.75rem"
                >
                  Sin extras por ahora
                </p>
              </div>

              <!-- Total + cobrar -->
              <div class="px-4 py-3 border-top">
                <div class="d-flex justify-content-between mb-1">
                  <span class="small text-body-secondary">Renta</span>
                  <span class="small fw-semibold">${{ pos.ventaActiva?.precioPorHora * duracion }}</span>
                </div>
                <div class="d-flex justify-content-between mb-2">
                  <span class="small text-body-secondary">Extras</span>
                  <span class="small fw-semibold">${{ pos.totalCarrito }}</span>
                </div>
                <div
                  class="d-flex justify-content-between p-2 rounded-3 mb-3"
                  style="background: var(--nx-raised)"
                >
                  <span class="fw-semibold small" style="color: var(--nx-text)">Total</span>
                  <span class="fw-semibold" style="color: var(--nx-text)">
                    ${{ pos.totalConRenta(pos.ventaActiva?.precioPorHora * duracion) }}
                  </span>
                </div>

                <button
  class="btn w-100 fw-semibold text-white rounded-3"
  style="background: var(--nx-accent)"
  @click="pos.cobrar({
    duracionHoras: duracion,
    juegoSeleccionado
  })"
>Cobrar</button>
<p
  v-if="pos.carrito.length === 0"
  class="text-center text-body-secondary mt-2 mb-0"
  style="font-size: 0.75rem"
>
  Agrega al menos un producto para cobrar
</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { usePosStore } from '../stores/posStore'


export default {
  name: 'PosModal',
  setup() {
    const pos = usePosStore()
    return { pos }
  },
  data() {
    return {
      duracion: 1,
      categoriaActiva: 'todos',
      juegoTabActivo: 'accion',
      juegoSeleccionado: null,
      puedeScrollIzq: false,
      puedeScrollDer: true,
      categorias: [
        { value: 'todos',  label: 'Todos'   },
        { value: 'comida', label: 'Comida'  },
        { value: 'bebida', label: 'Bebidas' },
        { value: 'snack',  label: 'Snacks'  },
        { value: 'extra',  label: 'Extras'  },
      ],
      juegosTabs: [
        { value: 'accion',   label: 'Acción'     },
        { value: 'deportes', label: 'Deportes'   },
        { value: 'multi',    label: 'Multijugador' },
        { value: 'rpg',      label: 'RPG'        },
      ],
    }
  },
  computed: {
    menuFiltrado() {
      if (this.categoriaActiva === 'todos') return this.pos.menu
      return this.pos.menu.filter((i) => i.categoria === this.categoriaActiva)
    },
    juegosFiltrados() {
  return this.pos.juegos
},
  },
  watch: {
    juegoTabActivo() {
      this.$nextTick(() => {
        const el = this.$refs.carruselRef
        if (el) {
          el.scrollLeft = 0
          this.actualizarFlechas()
        }
      })
    },
  },
  methods: {
    seleccionarJuego(juego) {
      this.juegoSeleccionado = this.juegoSeleccionado?.id === juego.id ? null : juego
    },
    scrollCarrusel(dir) {
      const el = this.$refs.carruselRef
      if (!el) return
      el.scrollBy({ left: dir * 200, behavior: 'smooth' })
      setTimeout(() => this.actualizarFlechas(), 300)
    },
    actualizarFlechas() {
      const el = this.$refs.carruselRef
      if (!el) return
      this.puedeScrollIzq = el.scrollLeft > 4
      this.puedeScrollDer = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
    },
  },
  mounted() {
    this.$nextTick(() => {
      const el = this.$refs.carruselRef
      if (el) el.addEventListener('scroll', this.actualizarFlechas)
    })
  },
  beforeUnmount() {
    const el = this.$refs.carruselRef
    if (el) el.removeEventListener('scroll', this.actualizarFlechas)
  },
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.68);
  z-index: 1050;
}
.modal-box {
  background: var(--nx-card);
  width: 100%;
  max-width: 900px;
  max-height: 92vh;
}


/* ── Carrusel ── */
.carrusel-wrapper { position: relative; }

.carrusel-track {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 6px;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.carrusel-track::-webkit-scrollbar { display: none; }

.juego-card {
  flex-shrink: 0;
  width: 100px;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.15s, transform 0.15s;
  scroll-snap-align: start;
  background: var(--nx-card);
}
.juego-card:hover { border-color: var(--nx-line); }
.juego-card-selected { border-color: var(--nx-control-line) !important; }

.juego-cover {
  height: 72px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.juego-check {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--nx-accent);
  color: var(--nx-text);
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}
.juego-info {
  padding: 6px 8px;
  background: var(--nx-card);
}

.carrusel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-60%);
  z-index: 2;
  background: var(--nx-raised);
  border: 1.5px solid var(--nx-line);
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  color: var(--nx-text);
  cursor: pointer;
  line-height: 1;
  padding: 0;
}
.carrusel-arrow-left  { left: -14px; }
.carrusel-arrow-right { right: -14px; }
.carrusel-arrow:hover { background: var(--nx-raised); }


.menu-item {
  background: var(--nx-raised);
  border: 2px solid transparent;
  transition: border-color 0.15s;
}
.menu-item-active { border-color: var(--nx-control-line); background: var(--nx-raised); }

.btn-contador {
  width: 22px; height: 22px;
  border-radius: 50%;
  border: none;
  background: var(--nx-accent);
  color: var(--nx-text);
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.btn-agregar {
  width: 26px; height: 26px;
  border-radius: 50%;
  border: none;
  background: var(--nx-raised);
  color: var(--nx-text);
  font-size: 1rem;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}


.modal-enter-active, .modal-leave-active { transition: opacity 0.25s ease; }
.modal-enter-active .modal-box,
.modal-leave-active .modal-box { transition: transform 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal-box { transform: translateY(20px) scale(0.97); }


.fade-enter-active, .fade-leave-active { transition: opacity 0.2s, transform 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-4px); }
</style>