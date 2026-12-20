<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Productos
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Inventario y control de stock</p>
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
          v-if="isAdmin"
          class="btn btn-sm fw-semibold text-white rounded-3 d-flex align-items-center gap-2"
          style="background-color: var(--nx-accent)"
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
                        <h3 class="fw-semibold small mb-0" style="color: var(--nx-text)">{{ producto.nombre }}</h3>
                        <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">ID #{{ producto.id }}</p>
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
                  <td class="px-3 py-3 fw-semibold" style="color: var(--nx-text)">
                    ${{ Number(producto.precio).toFixed(2) }}
                  </td>

                  <!-- Stock -->
                  <td class="px-3 py-3 fw-semibold" style="color: var(--nx-text)">
                    {{ producto.stock }}
                  </td>

                  <!-- Estado -->
                  <td class="px-3 py-3">
                    <span class="badge rounded-pill fw-semibold" :style="estadoStock(producto.stock)">
                      {{ textoEstado(producto.stock) }}
                    </span>
                  </td>

                  <!-- Puntos -->
                  <td class="px-3 py-3">
                    <span v-if="producto.disponibleConPuntos" class="badge rounded-pill fw-semibold"
                          style="background: var(--nx-raised); color: var(--nx-text)">
                      {{ producto.costoEnPuntos }} pts
                    </span>
                    <span v-else class="small" style="color: var(--nx-muted)">—</span>
                  </td>

                  <!-- Acciones -->
                  <td class="px-4 py-3 text-end">
                    <div v-if="isAdmin" class="d-flex gap-2 justify-content-end">
                      <button
                    aria-label="Editar"
                        class="btn btn-sm rounded-3 fw-semibold"
                        style="background: var(--nx-raised); color: var(--nx-text); border: 1px solid var(--nx-line)"
                        @click="store.abrirModalEditar(producto)"
                      >
                        <font-awesome-icon icon="pen" />
                      </button>
                      <button
                    aria-label="Eliminar"
                        class="btn btn-sm rounded-3 fw-semibold"
                        style="background: var(--nx-danger-soft); color: var(--nx-danger); border: 1px solid var(--nx-danger-line)"
                        @click="store.eliminarProducto(producto.id)"
                      >
                        <font-awesome-icon icon="trash" />
                      </button>
                    </div>
                    <span v-else class="small" style="color: var(--nx-muted)">—</span>
                  </td>
                </tr>

                <!-- Empty -->
                <tr v-if="store.productosFiltrados.length === 0">
                  <td colspan="7">
                    <div class="empty-state-prod">
                      <div class="empty-icon-prod">
                        <font-awesome-icon icon="box-open" />
                      </div>
                      <p class="fw-semibold mb-1" style="color: var(--nx-text-2); font-size: 0.95rem">Sin productos</p>
                      <p class="mb-0" style="color: var(--nx-muted); font-size: 0.8rem">Agrega el primer producto con el botón de arriba</p>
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
                 style="background: var(--nx-card); border: 1px solid var(--nx-line);">
          <header class="mb-3">
            <h3 class="fw-semibold fs-6 mb-0" style="color: var(--nx-text)">Resumen</h3>
            <p class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">Estado actual</p>
          </header>
          <div class="d-flex flex-column gap-2">
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Total productos</span>
              <span class="fw-semibold" style="color: var(--nx-text)">{{ store.resumen.total }}</span>
            </div>
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Sin stock</span>
              <span class="fw-semibold" style="color: var(--nx-danger)">{{ store.resumen.sinStock }}</span>
            </div>
            <div class="p-3 rounded-3 d-flex justify-content-between"
                 style="background: var(--nx-raised)">
              <span class="small fw-semibold" style="color: var(--nx-text)">Valor inventario</span>
              <span class="fw-semibold" style="color: var(--nx-ok)">${{ store.valorInventario }}</span>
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
        { label: 'Todos',     value: 'todos',     color: 'var(--nx-text)' },
        { label: 'Comida',    value: 'comida',    color: 'var(--nx-text)' },
        { label: 'Bebida',    value: 'bebida',    color: 'var(--nx-text)' },
        { label: 'Accesorio', value: 'accesorio', color: 'var(--nx-text)' },
      ],
    }
  },
  methods: {
    iconoCategoria(categoria) {
      return { comida: 'hamburger', bebida: 'wine-bottle', accesorio: 'headset' }[categoria] ?? 'box-open'
    },
    colorCategoria(categoria) {
      return {}[categoria] ?? 'var(--nx-text-2)'
    },
    estadoStock(stock) {
      if (stock <= 0) return { backgroundColor: 'var(--nx-danger-soft)', color: 'var(--nx-danger)' }
      if (stock < 5)  return { backgroundColor: 'var(--nx-raised)', color: 'var(--nx-text)' }
      return { backgroundColor: 'var(--nx-ok-soft)', color: 'var(--nx-ok)' }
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
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table background */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: var(--nx-text);
  --bs-table-border-color: var(--nx-line);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: var(--nx-text);
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  
 
  color: var(--nx-text-2);
  background: var(--nx-raised) !important;
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}

/* Rows */
.fila-producto {
  transition: background 0.15s;
}
.fila-producto td {
  padding: 0.9rem 1rem;
  border-color: var(--nx-line) !important;
}
.fila-producto:hover {
  background: var(--nx-raised) !important;
}

/* Empty state */
.empty-state-prod {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-prod {
  width: 64px; height: 64px; border-radius: 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 1.5rem;
  margin-bottom: 1rem;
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
