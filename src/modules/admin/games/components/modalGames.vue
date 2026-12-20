<template>
  <teleport to="body">
    <transition name="fade">
      <div
        v-if="store.modalAbierto"
        class="modal-backdrop-custom"
        @click.self="store.cerrarModal()"
      >
        <transition name="slide-up">
          <div v-if="store.modalAbierto" class="modal-panel rounded-4 overflow-hidden">

            <!-- Header -->
            <header
              class="px-4 py-4 d-flex align-items-center justify-content-between"
              style="background: var(--nx-card); border-bottom: 1px solid var(--nx-line)"
            >
              <div class="d-flex align-items-center gap-3">
                <div>
                  <h2 class="text-white fw-semibold mb-0 fs-5">Agregar juego</h2>
                  <p class="mb-0 small" style="color: var(--nx-text)">
                    Completa los datos del juego
                  </p>
                </div>
              </div>
              <button class="btn-close btn-close-white" @click="store.cerrarModal()" />
            </header>

            <!-- Body -->
            <div class="px-4 py-4 d-flex flex-column gap-3">

              <!-- Nombre -->
              <div>
                <label class="form-label small fw-semibold text-body mb-1">
                  Nombre del juego <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.nombre"
                  type="text"
                  class="form-control rounded-3"
                  :class="{ 'is-invalid': errores.nombre }"
                  placeholder="Ej. Spider-Man 2"
                  style="border-color: var(--nx-line)"
                  @input="errores.nombre = ''"
                />
                <div v-if="errores.nombre" class="invalid-feedback">{{ errores.nombre }}</div>
              </div>

              <!-- Consola + Género -->
              <div class="row g-3">
                <div class="col-6">
                  <label class="form-label small fw-semibold text-body mb-1">
                    Consola <span class="text-danger">*</span>
                  </label>

                  <!-- Loading consolas -->
                  <div v-if="store.consolas.length === 0" class="form-select rounded-3 text-body-secondary d-flex align-items-center gap-2" style="border-color: var(--nx-line); pointer-events: none">
                    <span class="spinner-border spinner-border-sm" style="color: var(--nx-text)" />
                    <span style="font-size: 0.85rem">Cargando…</span>
                  </div>

                  <select
                    v-else
                    v-model="form.consola"
                    class="form-select rounded-3"
                    :class="{ 'is-invalid': errores.consola }"
                    style="border-color: var(--nx-line)"
                    @change="errores.consola = ''"
                  >
                    <option value="" disabled>Seleccionar…</option>
                    <option v-for="c in store.consolas" :key="c" :value="c">{{ c }}</option>
                  </select>
                  <div v-if="errores.consola" class="invalid-feedback">{{ errores.consola }}</div>

                  <!-- Info de cuántas consolas aplican -->
                  <p v-if="form.consola" class="mb-0 mt-1" style="font-size: 0.75rem; color: var(--nx-text)">
                    {{ consolasMatch }} consola(s) con ese nombre en el sistema
                  </p>
                </div>

                <div class="col-6">
                  <label class="form-label small fw-semibold text-body mb-1">
                    Género <span class="text-danger">*</span>
                  </label>
                  <select
                    v-model="form.genero"
                    class="form-select rounded-3"
                    :class="{ 'is-invalid': errores.genero }"
                    style="border-color: var(--nx-line)"
                    @change="errores.genero = ''"
                  >
                    <option value="" disabled>Seleccionar…</option>
                    <option v-for="g in store.generos" :key="g" :value="g">{{ g }}</option>
                  </select>
                  <div v-if="errores.genero" class="invalid-feedback">{{ errores.genero }}</div>
                </div>
              </div>

              <!-- Toggle disponibilidad -->
              <div
                class="d-flex align-items-center justify-content-between p-3 rounded-3"
                style="background-color: var(--nx-raised); border: 1.5px solid var(--nx-line)"
              >
                <div>
                  <p class="small fw-semibold text-body mb-0">Disponible para renta</p>
                  <p class="text-body-secondary mb-0" style="font-size: 0.75rem">
                    El juego aparecerá como disponible desde el inicio
                  </p>
                </div>
                <div class="form-check form-switch mb-0">
                  <input
                    v-model="form.disponible"
                    class="form-check-input"
                    type="checkbox"
                    role="switch"
                    style="width: 2.5rem; height: 1.3rem; cursor: pointer"
                    :style="form.disponible ? { backgroundColor: 'var(--nx-accent)', borderColor: 'var(--nx-control-line)' } : {}"
                  />
                </div>
              </div>

            </div>

            <!-- Footer -->
            <footer class="px-4 py-3 d-flex justify-content-end gap-2" style="border-top: 1px solid var(--nx-line)">
              <button
                class="btn btn-sm fw-semibold rounded-3 px-4"
                style="background-color: var(--nx-raised); color: var(--nx-text)"
                @click="store.cerrarModal()"
              >
                Cancelar
              </button>
              <button
                class="btn btn-sm fw-semibold text-white rounded-3 px-4"
                style="background-color: var(--nx-accent)"
                :disabled="store.isLoading"
                @click="guardar()"
              >
                <span v-if="store.isLoading" class="spinner-border spinner-border-sm me-1" />
                <font-awesome-icon v-else icon="plus" class="me-1" />
                Agregar juego
              </button>
            </footer>

          </div>
        </transition>
      </div>
    </transition>
  </teleport>
</template>

<script>
import { useJuegosStore } from '../store/games'

const formInicial = () => ({
  nombre: '',
  consola: '',
  genero: '',
  disponible: true,
})

export default {
  name: 'modalGames',

  setup() {
    const store = useJuegosStore()
    return { store }
  },

  data() {
    return {
      form: formInicial(),
      errores: {},
    }
  },

  computed: {
    // Cuántas consolas físicas coinciden con la seleccionada
    consolasMatch() {
      if (!this.form.consola) return 0
      return this.store.consolasRaw.filter((c) => c.nombre === this.form.consola).length
    },
  },

  watch: {
    'store.modalAbierto'(val) {
      if (val) {
        this.form = formInicial()
        this.errores = {}
      }
    },
  },

  methods: {
    validar() {
      const e = {}
      if (!this.form.nombre.trim()) e.nombre  = 'El nombre es obligatorio.'
      if (!this.form.consola)       e.consola = 'Selecciona una consola.'
      if (!this.form.genero)        e.genero  = 'Selecciona un género.'
      this.errores = e
      return Object.keys(e).length === 0
    },

    async guardar() {
      if (!this.validar()) return
      await this.store.agregarJuego({ ...this.form })
    },
  },
}
</script>

<style scoped>
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.68);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.modal-panel {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.2s var(--nx-ease), opacity 0.25s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(24px) scale(0.97);
  opacity: 0;
}
</style>