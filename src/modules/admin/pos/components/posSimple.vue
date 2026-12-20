<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="pos.modalAbierto"
        class="pos-backdrop d-flex align-items-center justify-content-center p-3"
        @click.self="pos.cerrarVenta()"
      >
        <div class="pos-box rounded-4 overflow-hidden d-flex flex-column">

          <!-- HEADER -->
          <header class="pos-header d-flex justify-content-between align-items-center px-4 py-3">
            <div class="d-flex align-items-center gap-3">
              <div>
                <p class="mb-0 fw-semibold" style="color: var(--nx-text); font-size: 0.95rem">Punto de venta</p>
                <p v-if="pos.sesionActual" class="mb-0 d-flex align-items-center gap-1" style="font-size: 0.75rem">
                  <span class="sesion-badge">
                    <font-awesome-icon icon="stopwatch" style="font-size: 0.75rem" />
                    Sesión: {{ pos.sesionActual.nombre }}
                  </span>
                </p>
                <p v-else class="mb-0" style="font-size: 0.75rem; color: var(--nx-muted)">
                  Venta sin sesión
                </p>
              </div>
            </div>
            <button class="pos-close-btn" aria-label="Cerrar" @click="pos.cerrarVenta()"><font-awesome-icon icon="xmark" /></button>
          </header>

          <!-- BODY -->
          <div class="d-flex flex-column flex-lg-row flex-grow-1 overflow-hidden">

            <!-- IZQUIERDA: productos -->
            <div class="flex-grow-1 p-4 overflow-auto pos-body-left">

              <p class="sec-label">Productos</p>

              <div v-if="pos.cargando" class="text-center py-4">
                <div class="spinner-border spinner-border-sm" style="color: var(--nx-text)" />
              </div>

              <div v-else class="row g-2">
                <div
                  v-for="item in pos.menu"
                  :key="item.id"
                  class="col-6 col-xl-4"
                >
                  <div class="producto-card d-flex flex-column justify-content-between gap-2 p-3 rounded-3">
                    <div>
                      <p class="mb-0 fw-semibold" style="color: var(--nx-text); font-size: 0.85rem">
                        {{ item.nombre }}
                      </p>
                      <p class="mb-0" style="color: var(--nx-text); font-size: 0.8rem; font-weight: 600">
                        ${{ item.precio }}
                      </p>
                      <p class="mb-0" style="color: var(--nx-muted); font-size: 0.75rem">
                        Stock: {{ item.stock }}
                      </p>
                    </div>

                    <!-- Con cantidad -->
                    <div v-if="pos.itemEnCarrito(item.id)" class="d-flex align-items-center gap-1">
                      <button class="qty-btn" @click="pos.quitarItem(item.id)">−</button>
                      <span class="qty-num">{{ pos.itemEnCarrito(item.id).cantidad }}</span>
                      <button class="qty-btn" @click="pos.agregarItem(item)">+</button>
                    </div>

                    <!-- Sin cantidad -->
                    <button v-else class="add-btn" @click="pos.agregarItem(item)">
                      <font-awesome-icon icon="plus" class="me-1" />
                      Agregar
                    </button>
                  </div>
                </div>
              </div>

            </div>

            <!-- DERECHA: ticket -->
            <aside class="pos-ticket p-4 d-flex flex-column">

              <p class="sec-label">Ticket</p>

              <!-- Sesión info en ticket -->
              <div v-if="pos.sesionActual" class="ticket-sesion-row mb-3">
                <font-awesome-icon icon="stopwatch" style="font-size: 0.75rem" />
                <span>{{ pos.sesionActual.nombre }}</span>
              </div>

              <!-- Productos en carrito -->
              <div class="flex-grow-1 overflow-auto">
                <div
                  v-for="item in pos.carrito"
                  :key="item.id"
                  class="ticket-row"
                >
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="ticket-item-name">{{ item.nombre }}</span>
                    <button class="ticket-remove" @click="pos.quitarItem(item.id)" title="Quitar uno">−</button>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="ticket-qty">x{{ item.cantidad }}</span>
                    <span class="ticket-price">${{ (item.precio * item.cantidad).toFixed(2) }}</span>
                  </div>
                </div>

                <div v-if="pos.carrito.length === 0" class="ticket-empty">
                  <font-awesome-icon icon="shopping-cart" style="font-size: 1.4rem; color: var(--nx-muted)" />
                  <p>Carrito vacío</p>
                </div>
              </div>

              <hr class="ticket-divider" />

              <div class="d-flex justify-content-between align-items-center mb-3">
                <span style="color: var(--nx-text-2); font-size: 0.875rem">Total</span>
                <span class="ticket-total">${{ pos.totalCarrito.toFixed(2) }}</span>
              </div>

              <button
                class="cobrar-btn"
                :disabled="pos.carrito.length === 0"
                @click="pos.cobrar()"
              >
                <font-awesome-icon icon="cash-register" class="me-2" />
                Cobrar
              </button>

            </aside>

          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { usePosStore } from '../stores/posStoreSimple'

export default {
  name: 'PosModal',
  setup() {
    return { pos: usePosStore() }
  },
}
</script>

<style scoped>
.pos-backdrop {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.68);
  z-index: 1050;
}

.pos-box {
  width: 100%;
  max-width: 860px;
  max-height: 90vh;
  background: var(--nx-bg);
  border: 1px solid var(--nx-line);
}

/* Header */
.pos-header {
  background: var(--nx-raised);
  border-bottom: 1px solid var(--nx-line);
}
.pos-icon-wrap {
  width: 36px; height: 36px;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 0.9rem; flex-shrink: 0;
}
.pos-close-btn {
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.4rem;
  color: var(--nx-text-2);
  font-size: 0.85rem;
  padding: 0.2rem 0.55rem;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.pos-close-btn:hover { background: var(--nx-danger-soft); color: var(--nx-danger); border-color: var(--nx-danger-line); }

.sesion-badge {
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.5rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  color: var(--nx-text);
  font-size: 0.75rem; font-weight: 600;
}

/* Body */
.pos-body-left { background: var(--nx-bg); }

.sec-label {
  font-size: 0.75rem; font-weight: 600; 
  color: var(--nx-muted);
  margin: 0 0 0.85rem;
}

/* Producto cards */
.producto-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  transition: border-color 0.2s, background 0.2s;
  min-height: 110px;
}
.producto-card:hover { border-color: var(--nx-line); background: var(--nx-raised); }

.qty-btn {
  width: 28px; height: 28px;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.35rem;
  color: var(--nx-text); font-size: 1rem; font-weight: 600;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.qty-btn:hover { background: var(--nx-raised); }
.qty-num {
  min-width: 24px; text-align: center;
  font-weight: 600; color: var(--nx-text); font-size: 0.9rem;
}

.add-btn {
  width: 100%; padding: 0.3rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.4rem;
  color: var(--nx-text); font-size: 0.78rem; font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.add-btn:hover { background: var(--nx-raised); }

/* Ticket */
.pos-ticket {
  width: 260px;
  flex-shrink: 0;
  background: var(--nx-card);
  border-left: 1px solid var(--nx-line);
}

.ticket-sesion-row {
  display: flex; align-items: center; gap: 0.4rem;
  padding: 0.4rem 0.6rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.5rem;
  color: var(--nx-text); font-size: 0.75rem; font-weight: 600;
}

.ticket-row {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--nx-line);
}
.ticket-item-name { color: var(--nx-text); font-size: 0.82rem; font-weight: 600; }
.ticket-remove {
  background: none; border: none;
  color: var(--nx-danger); font-size: 0.9rem;
  cursor: pointer; padding: 0 0.25rem;
  transition: color 0.15s;
}
.ticket-remove:hover { color: var(--nx-danger); }
.ticket-qty  { color: var(--nx-muted); font-size: 0.75rem; }
.ticket-price { color: var(--nx-text); font-size: 0.82rem; font-weight: 600; }

.ticket-empty {
  display: flex; flex-direction: column; align-items: center;
  gap: 0.5rem; padding: 2rem 0;
  color: var(--nx-muted); font-size: 0.8rem;
}
.ticket-empty p { margin: 0; }

.ticket-divider { border-color: var(--nx-line); margin: 0.75rem 0; }

.ticket-total {
  font-size: 1.4rem; font-weight: 600; color: var(--nx-text);
}

.cobrar-btn {
  width: 100%; padding: 0.65rem;
  background: var(--nx-accent);
  color: var(--nx-text); font-weight: 600; font-size: 0.9rem;
  border: none; border-radius: 0.5rem;
  cursor: pointer;
  transition: opacity 0.2s;
}
.cobrar-btn:hover:not(:disabled) {
  opacity: 0.9;
}
.cobrar-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Transition */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
