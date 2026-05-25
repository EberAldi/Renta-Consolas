<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="pos.modalAbierto"
        class="pos-backdrop d-flex align-items-center justify-content-center p-3"
        @click.self="pos.cerrarVenta()"
      >
        <div class="pos-box rounded-4 shadow-lg overflow-hidden d-flex flex-column">

          <!-- HEADER -->
          <header class="pos-header d-flex justify-content-between align-items-center px-4 py-3">
            <div class="d-flex align-items-center gap-3">
              <div class="pos-icon-wrap">
                <font-awesome-icon icon="shopping-cart" />
              </div>
              <div>
                <p class="mb-0 fw-black" style="color: #fff; font-size: 0.95rem">Punto de Venta</p>
                <p v-if="pos.sesionActual" class="mb-0 d-flex align-items-center gap-1" style="font-size: 0.75rem">
                  <span class="sesion-badge">
                    <font-awesome-icon icon="stopwatch" style="font-size: 0.6rem" />
                    Sesión: {{ pos.sesionActual.nombre }}
                  </span>
                </p>
                <p v-else class="mb-0" style="font-size: 0.75rem; color: rgba(255,255,255,0.4)">
                  Venta sin sesión
                </p>
              </div>
            </div>
            <button class="pos-close-btn" @click="pos.cerrarVenta()">✕</button>
          </header>

          <!-- BODY -->
          <div class="d-flex flex-column flex-lg-row flex-grow-1 overflow-hidden">

            <!-- IZQUIERDA: productos -->
            <div class="flex-grow-1 p-4 overflow-auto pos-body-left">

              <p class="sec-label">Productos</p>

              <div v-if="pos.cargando" class="text-center py-4">
                <div class="spinner-border spinner-border-sm" style="color: #685aff" />
              </div>

              <div v-else class="row g-2">
                <div
                  v-for="item in pos.menu"
                  :key="item.id"
                  class="col-6 col-xl-4"
                >
                  <div class="producto-card d-flex flex-column justify-content-between gap-2 p-3 rounded-3">
                    <div>
                      <p class="mb-0 fw-semibold" style="color: #fff; font-size: 0.85rem">
                        {{ item.emoji }} {{ item.nombre }}
                      </p>
                      <p class="mb-0" style="color: #9ccfff; font-size: 0.8rem; font-weight: 700">
                        ${{ item.precio }}
                      </p>
                      <p class="mb-0" style="color: rgba(255,255,255,0.3); font-size: 0.7rem">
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
                  <font-awesome-icon icon="shopping-cart" style="font-size: 1.4rem; color: rgba(255,255,255,0.15)" />
                  <p>Carrito vacío</p>
                </div>
              </div>

              <hr class="ticket-divider" />

              <div class="d-flex justify-content-between align-items-center mb-3">
                <span style="color: rgba(255,255,255,0.6); font-size: 0.875rem">Total</span>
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
  background: rgba(0,0,0,0.6);
  z-index: 1050;
  backdrop-filter: blur(5px);
}

.pos-box {
  width: 100%;
  max-width: 860px;
  max-height: 90vh;
  background: #0d0d1a;
  border: 1px solid rgba(104,90,255,0.25);
}

/* Header */
.pos-header {
  background: rgba(104,90,255,0.1);
  border-bottom: 1px solid rgba(104,90,255,0.2);
}
.pos-icon-wrap {
  width: 36px; height: 36px;
  background: rgba(104,90,255,0.2);
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #9ccfff; font-size: 0.9rem; flex-shrink: 0;
}
.pos-close-btn {
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.4rem;
  color: rgba(255,255,255,0.5);
  font-size: 0.85rem;
  padding: 0.2rem 0.55rem;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.pos-close-btn:hover { background: rgba(255,107,107,0.2); color: #ff6b6b; border-color: rgba(255,107,107,0.3); }

.sesion-badge {
  display: inline-flex; align-items: center; gap: 0.3rem;
  padding: 0.15rem 0.5rem;
  background: rgba(240,255,195,0.1);
  border: 1px solid rgba(240,255,195,0.25);
  border-radius: 2rem;
  color: #f0ffc3;
  font-size: 0.72rem; font-weight: 600;
}

/* Body */
.pos-body-left { background: #0d0d1a; }

.sec-label {
  font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.07em; color: rgba(255,255,255,0.35);
  margin: 0 0 0.85rem;
}

/* Producto cards */
.producto-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  transition: border-color 0.2s, background 0.2s;
  min-height: 110px;
}
.producto-card:hover { border-color: rgba(104,90,255,0.3); background: rgba(104,90,255,0.05); }

.qty-btn {
  width: 28px; height: 28px;
  background: rgba(104,90,255,0.15);
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 0.35rem;
  color: #9ccfff; font-size: 1rem; font-weight: 700;
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.qty-btn:hover { background: rgba(104,90,255,0.3); }
.qty-num {
  min-width: 24px; text-align: center;
  font-weight: 700; color: #fff; font-size: 0.9rem;
}

.add-btn {
  width: 100%; padding: 0.3rem;
  background: rgba(104,90,255,0.12);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 0.4rem;
  color: #9ccfff; font-size: 0.78rem; font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.add-btn:hover { background: rgba(104,90,255,0.25); }

/* Ticket */
.pos-ticket {
  width: 260px;
  flex-shrink: 0;
  background: rgba(255,255,255,0.025);
  border-left: 1px solid rgba(255,255,255,0.07);
}

.ticket-sesion-row {
  display: flex; align-items: center; gap: 0.4rem;
  padding: 0.4rem 0.6rem;
  background: rgba(240,255,195,0.06);
  border: 1px solid rgba(240,255,195,0.15);
  border-radius: 0.5rem;
  color: #f0ffc3; font-size: 0.75rem; font-weight: 600;
}

.ticket-row {
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}
.ticket-item-name { color: #fff; font-size: 0.82rem; font-weight: 600; }
.ticket-remove {
  background: none; border: none;
  color: rgba(255,107,107,0.5); font-size: 0.9rem;
  cursor: pointer; padding: 0 0.25rem;
  transition: color 0.15s;
}
.ticket-remove:hover { color: #ff6b6b; }
.ticket-qty  { color: rgba(255,255,255,0.4); font-size: 0.75rem; }
.ticket-price { color: #9ccfff; font-size: 0.82rem; font-weight: 700; }

.ticket-empty {
  display: flex; flex-direction: column; align-items: center;
  gap: 0.5rem; padding: 2rem 0;
  color: rgba(255,255,255,0.25); font-size: 0.8rem;
}
.ticket-empty p { margin: 0; }

.ticket-divider { border-color: rgba(255,255,255,0.08); margin: 0.75rem 0; }

.ticket-total {
  font-size: 1.4rem; font-weight: 900; color: #f0ffc3;
}

.cobrar-btn {
  width: 100%; padding: 0.65rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700; font-size: 0.9rem;
  border: none; border-radius: 0.5rem;
  cursor: pointer;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.cobrar-btn:hover:not(:disabled) {
  opacity: 0.9;
  box-shadow: 0 4px 18px rgba(104,90,255,0.35);
}
.cobrar-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Transition */
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
