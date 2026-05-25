<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px">
            <font-awesome-icon icon="box-open" class="text-white small" />
          </div>
          Productos
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Inventario y control de stock</p>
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
          v-if="isAdmin"
          class="btn btn-sm fw-bold text-white rounded-3 d-flex align-items-center gap-2"
          style="background-color: #685aff"
          @click="store.abrirModal()"
        >
          <font-awesome-icon icon="plus" />
          Agregar producto
        </button>
      </div>
    </header>

    <div class="row g-4">

      <!-- Tabla -->
      <section class="col-12 col-xl-9">
        <div class="tabla-section">
          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th class="th-cell">Producto</th>
                  <th class="th-cell">Categoría</th>
                  <th class="th-cell">Precio</th>
                  <th class="th-cell">Stock</th>
                  <th class="th-cell">Estado</th>
                  <th class="th-cell">Puntos</th>
                  <th class="th-cell text-end">Acciones</th>
                </tr>
              </thead>

              <tbody v-if="store.isLoading">
                <tr v-for="n in 5" :key="n">
                  <td colspan="6" class="p-4">
                    <div class="skeleton" style="height: 18px; border-radius: 8px" />
                  </td>
                </tr>
              </tbody>

              <tbody v-else>
                <tr v-for="producto in store.productosFiltrados" :key="producto.id" class="fila-producto">
                  <!-- Producto -->
                  <td class="px-4 py-3">
                    <div class="d-flex align-items-center gap-3">
                      <div class="rounded-3 d-flex align-items-center justify-content-center"
                           :style="{
                             width: '42px', height: '42px',
                             backgroundColor: colorCategoria(producto.categoria) + '22'
                           }">
                        <font-awesome-icon
                          :icon="iconoCategoria(producto.categoria)"
                          :style="{ color: colorCategoria(producto.categoria) }" />
                      </div>
                      <div>
                        <h3 class="fw-black small mb-0" style="color: #fff">{{ producto.nombre }}</h3>
                        <p class="mb-0" style="font-size: 0.72rem; color: rgba(255,255,255,0.35)">ID #{{ producto.id }}</p>
                      </div>
                    </div>
                  </td>

                  <!-- Categoría -->
                  <td class="px-3 py-3">
                    <span class="badge rounded-pill fw-semibold text-capitalize"
                          :style="{
                            backgroundColor: colorCategoria(producto.categoria) + '22',
                            color: colorCategoria(producto.categoria)
                          }">
                      {{ producto.categoria }}
                    </span>
                  </td>

                  <!-- Precio -->
                  <td class="px-3 py-3 fw-bold" style="color: #9ccfff">
                    ${{ Number(producto.precio).toFixed(2) }}
                  </td>

                  <!-- Stock -->
                  <td class="px-3 py-3 fw-bold" style="color: #fff">
                    {{ producto.stock }}
                  </td>

                  <!-- Estado -->
                  <td class="px-3 py-3">
                    <span class="badge rounded-pill fw-bold" :style="estadoStock(producto.stock)">
                      {{ textoEstado(producto.stock) }}
                    </span>
                  </td>

                  <!-- Puntos -->
                  <td class="px-3 py-3">
                    <span v-if="producto.disponibleConPuntos" class="badge rounded-pill fw-semibold"
                          style="background: rgba(240,255,195,0.12); color: #f0ffc3">
                      {{ producto.costoEnPuntos }} pts
                    </span>
                    <span v-else class="small" style="color: rgba(255,255,255,0.2)">—</span>
                  </td>

                  <!-- Acciones -->
                  <td class="px-4 py-3 text-end">
                    <div v-if="isAdmin" class="d-flex gap-2 justify-content-end">
                      <button
                        class="btn btn-sm rounded-3 fw-semibold"
                        style="background: rgba(104,90,255,0.1); color: #9ccfff; border: 1px solid rgba(104,90,255,0.25)"
                        @click="store.abrirModalEditar(producto)"
                      >
                        <font-awesome-icon icon="pen" />
                      </button>
                      <button
                        class="btn btn-sm rounded-3 fw-semibold"
                        style="background: rgba(255,107,107,0.1); color: #ff6b6b; border: 1px solid rgba(255,107,107,0.2)"
                        @click="store.eliminarProducto(producto.id)"
                      >
                        <font-awesome-icon icon="trash" />
                      </button>
                    </div>
                    <span v-else class="small" style="color: rgba(255,255,255,0.2)">—</span>
                  </td>
                </tr>

                <!-- Empty -->
                <tr v-if="store.productosFiltrados.length === 0">
                  <td colspan="7">
                    <div class="empty-state-prod">
                      <div class="empty-icon-prod">
                        <font-awesome-icon icon="box-open" />
                      </div>
                      <p class="fw-bold mb-1" style="color: rgba(255,255,255,0.5); font-size: 0.95rem">Sin productos</p>
                      <p class="mb-0" style="color: rgba(255,255,255,0.25); font-size: 0.8rem">Agrega el primer producto con el botón de arriba</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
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
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Total productos</span>
              <span class="fw-black" style="color: #685aff">{{ store.resumen.total }}</span>
            </div>
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Sin stock</span>
              <span class="fw-black" style="color: #ff6b6b">{{ store.resumen.sinStock }}</span>
            </div>
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: rgba(255,255,255,0.04)">
              <span class="small fw-semibold" style="color: rgba(255,255,255,0.7)">Valor inventario</span>
              <span class="fw-black" style="color: #6dffaa">${{ store.valorInventario }}</span>
            </div>
          </div>
        </article>
      </aside>
    </div>

    <modal-products />

  </div>
</template>

<script>
import { onMounted, computed } from 'vue'
import { useProductsStore } from '../store/productosStore'
import { useAuthStore } from '../../login/store/authStore'
import modalProducts from '../components/productosModal.vue'

export default {
  name: 'ProductosView',
  components: { modalProducts },
  setup() {
    const store    = useProductsStore()
    const auth     = useAuthStore()
    const isAdmin  = computed(() => auth.user?.role === 'admin')
    onMounted(() => store.fetchProductos())
    return { store, isAdmin }
  },
  data() {
    return {
      filtros: [
        { label: 'Todos',     value: 'todos',     color: '#685aff' },
        { label: 'Comida',    value: 'comida',    color: '#f59e0b' },
        { label: 'Bebida',    value: 'bebida',    color: '#06b6d4' },
        { label: 'Accesorio', value: 'accesorio', color: '#9ccfff' },
      ],
    }
  },
  methods: {
    iconoCategoria(categoria) {
      return { comida: 'hamburger', bebida: 'wine-bottle', accesorio: 'headset' }[categoria] ?? 'box-open'
    },
    colorCategoria(categoria) {
      return { comida: '#f59e0b', bebida: '#06b6d4', accesorio: '#685aff' }[categoria] ?? '#685aff'
    },
    estadoStock(stock) {
      if (stock <= 0) return { backgroundColor: 'rgba(255,107,107,0.15)', color: '#ff6b6b' }
      if (stock < 5)  return { backgroundColor: 'rgba(240,255,195,0.15)', color: '#f0ffc3' }
      return { backgroundColor: 'rgba(109,255,170,0.12)', color: '#6dffaa' }
    },
    textoEstado(stock) {
      if (stock <= 0) return 'Sin stock'
      if (stock < 5)  return 'Bajo'
      return 'Disponible'
    },
  },
}
</script>

<style scoped>
/* Table container */
.tabla-section {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table background */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: #fff;
  --bs-table-border-color: rgba(255,255,255,0.05);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: #fff;
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(255,255,255,0.55);
  background: rgba(104,90,255,0.08) !important;
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}

/* Rows */
.fila-producto {
  transition: background 0.15s, box-shadow 0.15s;
}
.fila-producto td {
  padding: 0.9rem 1rem;
  border-color: rgba(255,255,255,0.04) !important;
}
.fila-producto:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

/* Empty state */
.empty-state-prod {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-prod {
  width: 64px; height: 64px; border-radius: 1rem;
  background: rgba(104,90,255,0.1);
  border: 1px solid rgba(104,90,255,0.2);
  display: flex; align-items: center; justify-content: center;
  color: #685aff; font-size: 1.5rem;
  margin-bottom: 1rem;
}

.skeleton {
  background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
