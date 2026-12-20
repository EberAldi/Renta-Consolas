<template>
  <div>
    <header class="page-header mb-4">
      <h1 class="page-title">Mis puntos</h1>
      <p class="page-sub">Acumula puntos jugando y canjéalos por descuentos</p>
    </header>

    <!-- Balance hero -->
    <section class="balance-hero mb-4">
      <div class="balance-left">
        <p class="balance-label">Saldo actual</p>
        <p class="balance-value">{{ store.puntos }} <span class="balance-unit">pts</span></p>
        <p class="balance-hint">Equivalente a ${{ (store.puntos * 0.1).toFixed(2) }} MXN en descuentos</p>
      </div>
    </section>

    <!-- How to earn -->
    <section class="how-section mb-4">
      <h2 class="section-title mb-3">¿Cómo ganar puntos?</h2>
      <div class="how-grid">
        <div class="how-card">
          <div class="how-icon"><font-awesome-icon icon="clock" /></div>
          <div>
            <p class="how-title">Por hora jugada</p>
            <p class="how-desc">Gana <strong>10 pts</strong> por cada hora de sesión reservada y completada</p>
          </div>
        </div>
        <div class="how-card">
          <div class="how-icon"><font-awesome-icon icon="tag" /></div>
          <div>
            <p class="how-title">Canje</p>
            <p class="how-desc"><strong>100 pts</strong> = $10 MXN de descuento en tu próxima sesión</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Canjear puntos -->
    <section class="section-card mb-4">
      <h2 class="section-title mb-1">Canjear puntos</h2>
      <p class="mb-3" style="font-size: 0.82rem; color: var(--nx-muted)">
        Productos disponibles para canjear con tus puntos acumulados
      </p>

      <div v-if="isLoadingCanjes" class="empty-state">
        <div class="spinner-border" style="color: var(--nx-text); width: 1.5rem; height: 1.5rem;" />
      </div>

      <div v-else-if="store.productosCanjeables.length === 0" class="empty-state">
        <font-awesome-icon icon="box-open" class="empty-icon" />
        <p class="empty-text">No hay productos disponibles para canjear por el momento</p>
      </div>

      <div v-else class="canjes-grid">
        <div
          v-for="p in store.productosCanjeables"
          :key="p.id"
          class="canje-card"
          :class="{ 'canje-card--disabled': store.puntos < p.costoEnPuntos }"
        >
          <div class="canje-emoji">
            <font-awesome-icon :icon="p.categoria === 'comida' ? 'hamburger' : p.categoria === 'bebida' ? 'wine-bottle' : 'gamepad'" />
          </div>
          <div class="canje-info">
            <p class="canje-nombre">{{ p.nombre }}</p>
            <p class="canje-stock">Stock: {{ p.stock }}</p>
          </div>
          <div class="canje-right">
            <p class="canje-costo">{{ p.costoEnPuntos }} pts</p>
            <button
              class="btn-canjear"
              :disabled="store.puntos < p.costoEnPuntos || canjeando === p.id"
              @click="canjear(p)"
            >
              <span v-if="canjeando === p.id" class="spinner-border spinner-border-sm" />
              <template v-else>
                {{ store.puntos < p.costoEnPuntos ? 'Sin puntos' : 'Canjear' }}
              </template>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- History -->
    <section class="section-card">
      <h2 class="section-title mb-3">Historial de puntos</h2>

      <div v-if="isLoading" class="empty-state">
        <div class="spinner-border" style="color: var(--nx-text); width: 1.5rem; height: 1.5rem;" />
      </div>

      <div v-else-if="store.historialPuntos.length === 0" class="empty-state">
        <font-awesome-icon icon="tag" class="empty-icon" />
        <p class="empty-text">Aún no tienes movimientos de puntos</p>
      </div>

      <div v-else class="historial-list">
        <div v-for="(item, i) in store.historialPuntos" :key="i" class="historial-row">
          <div class="historial-left">
            <div class="historial-tipo-icon" :class="`tipo-${item.tipo ?? (item.puntos > 0 ? 'sesion' : 'canje')}`">
              <font-awesome-icon :icon="tipoIcono(item.tipo, item.puntos)" style="font-size: 0.75rem" />
            </div>
            <div>
              <p class="historial-concepto">{{ item.concepto }}</p>
              <p class="historial-fecha">{{ formatFecha(item.fecha) }}</p>
            </div>
          </div>
          <span class="historial-pts" :class="item.puntos > 0 ? 'pts-plus' : 'pts-minus'">
            {{ item.puntos > 0 ? '+' : '' }}{{ item.puntos }} pts
          </span>
        </div>
      </div>
    </section>
  </div>

  <!-- Modal QR tras canje exitoso -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="canjeResult" class="canje-modal-backdrop" @click.self="cerrarCanjeResult">
        <div class="canje-modal">
          <div class="canje-modal-header">
            <p class="mb-0 fw-semibold" style="color: var(--nx-ok); font-size: 1rem">Canje listo</p>
            <button class="canje-modal-close" aria-label="Cerrar" @click="cerrarCanjeResult"><font-awesome-icon icon="xmark" /></button>
          </div>
          <div class="canje-modal-body">
            <p style="color: var(--nx-text-2); font-size: 0.82rem; text-align: center; margin: 0 0 1rem">
              Muestra este QR o el código al empleado del mostrador
            </p>

            <!-- QR -->
            <div class="canje-qr-wrap">
              <img :src="canjeResult.qr" alt="QR de canje" class="canje-qr-img" />
            </div>

            <!-- Código corto -->
            <div class="canje-codigo">
              {{ canjeResult.canjeCodigo }}
            </div>

            <p style="color: var(--nx-muted); font-size: 0.75rem; text-align: center; margin: 0.5rem 0 0">
              Puntos usados: <strong style="color: var(--nx-text)">{{ canjeResult.puntosUsados }} pts</strong>
            </p>
          </div>
          <div class="canje-modal-footer">
            <button class="btn-canje-ok" @click="cerrarCanjeResult">Entendido</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
import { useClienteStore } from '../store/clienteStore'

export default {
  name: 'MisPuntos',
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return {
      isLoading: false,
      isLoadingCanjes: false,
      canjeando: null,
      canjeResult: null,
    }
  },
  async mounted() {
    this.isLoading = true
    this.isLoadingCanjes = true
    await Promise.all([
      this.store.fetchPuntos(),
      this.store.fetchProductosCanjeables(),
    ])
    this.isLoading = false
    this.isLoadingCanjes = false
  },
  methods: {
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    },
    tipoIcono(tipo, puntos) {
      const map = { sesion: 'clock', pago: 'tag', venta: 'shopping-cart', canje: 'gift' }
      return map[tipo] ?? (puntos > 0 ? 'plus' : 'minus')
    },
    async canjear(producto) {
      this.canjeando = producto.id
      const result = await this.store.canjearProducto(producto.id)
      this.canjeando = null
      if (result) this.canjeResult = result
    },

    cerrarCanjeResult() {
      this.canjeResult = null
    },
  },
}
</script>

<style scoped>
.page-title { font-size: 1.6rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.3rem; }
.page-sub   { font-size: 0.9rem; color: var(--nx-muted); margin: 0; }

/* Balance hero */
.balance-hero {
  display: flex; align-items: center; justify-content: space-between;
  padding: 2rem 2.25rem;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
}
.balance-label { font-size: 0.82rem; color: var(--nx-text-2); margin: 0 0 0.4rem; }
.balance-value { font-size: 3.5rem; font-weight: 600; color: var(--nx-text); line-height: 1; margin: 0 0 0.5rem; }
.balance-unit  { font-size: 1.5rem; font-weight: 600; opacity: 0.7; }
.balance-hint  { font-size: 0.82rem; color: var(--nx-muted); margin: 0; }
.balance-icon  {
  font-size: 4rem; color: var(--nx-text);
  flex-shrink: 0;
}

/* How to earn */
.section-title { font-size: 1rem; font-weight: 600; color: var(--nx-text); margin: 0; }
.how-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; }
.how-card {
  display: flex; gap: 0.85rem; align-items: flex-start;
  padding: 1.1rem 1.25rem;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 0.75rem;
}
.how-icon {
  width: 36px; height: 36px;
  background: var(--nx-raised); border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); flex-shrink: 0;
}
.how-title { font-size: 0.875rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.25rem; }
.how-desc  { font-size: 0.8rem; color: var(--nx-text-2); margin: 0; line-height: 1.5; }
.how-desc strong { color: var(--nx-text); }

/* Section card */
.section-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  padding: 1.5rem;
}

/* Empty */
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 3rem 1rem; }
.empty-icon  { font-size: 2.5rem; color: var(--nx-muted); }
.empty-text  { font-size: 0.9rem; color: var(--nx-muted); margin: 0; }

/* History */
.historial-list { display: flex; flex-direction: column; }
.historial-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--nx-line);
}
.historial-row:last-child { border-bottom: none; }
.historial-left { display: flex; align-items: center; gap: 0.85rem; }
.historial-tipo-icon {
  width: 30px; height: 30px;
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.tipo-sesion  { background: var(--nx-ok-soft); color: var(--nx-ok); }
.tipo-pago    { background: var(--nx-raised); color: var(--nx-text); }
.tipo-venta   { background: var(--nx-raised);  color: var(--nx-text); }
.tipo-canje   { background: var(--nx-danger-soft); color: var(--nx-danger); }
.historial-concepto { font-size: 0.875rem; font-weight: 600; color: var(--nx-text); margin: 0 0 0.1rem; }
.historial-fecha    { font-size: 0.75rem; color: var(--nx-muted); margin: 0; }
.historial-pts { font-size: 0.9rem; font-weight: 600; white-space: nowrap; }
.pts-plus  { color: var(--nx-ok); }
.pts-minus { color: var(--nx-danger); }

/* Canjes */
.canjes-grid {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.canje-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem 1rem;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 0.75rem;
  transition: background 0.15s, border-color 0.15s;
}
.canje-card:hover:not(.canje-card--disabled) {
  background: var(--nx-raised);
  border-color: var(--nx-line);
}
.canje-card--disabled {
  opacity: 0.5;
}
.canje-emoji {
  font-size: 1.8rem;
  flex-shrink: 0;
  width: 42px;
  text-align: center;
}
.canje-info {
  flex: 1;
  min-width: 0;
}
.canje-nombre {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--nx-text);
  margin: 0 0 0.15rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.canje-stock {
  font-size: 0.75rem;
  color: var(--nx-muted);
  margin: 0;
}
.canje-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.35rem;
  flex-shrink: 0;
}
.canje-costo {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--nx-text);
  margin: 0;
}
.btn-canjear {
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.5rem;
  color: var(--nx-text);
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.3rem 0.75rem;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
  white-space: nowrap;
}
.btn-canjear:hover:not(:disabled) {
  background: var(--nx-raised);
  border-color: var(--nx-line);
}
.btn-canjear:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* Canje result modal */
.canje-modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0, 0, 0, 0.68);
  z-index: 1060;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.canje-modal {
  width: 100%;
  max-width: 360px;
  background: var(--nx-card);
  border: 1px solid var(--nx-ok-line);
  border-radius: 1.25rem;
  overflow: hidden;
}
.canje-modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1rem 1.25rem;
  background: var(--nx-ok-soft);
  border-bottom: 1px solid var(--nx-ok-line);
}
.canje-modal-close {
  background: var(--nx-raised); border: none;
  border-radius: 0.4rem; color: var(--nx-muted);
  font-size: 0.8rem; padding: 0.2rem 0.55rem; cursor: pointer;
}
.canje-modal-body {
  padding: 1.5rem;
  display: flex; flex-direction: column; align-items: center;
}
.canje-qr-wrap {
  background: var(--nx-card);
  border-radius: 0.75rem;
  padding: 0.75rem;
  display: inline-flex;
  margin-bottom: 1rem;
}
.canje-qr-img {
  width: 200px; height: 200px;
  object-fit: contain; display: block;
}
.canje-codigo {
  font-size: 2rem; font-weight: 600;
 
  color: var(--nx-text);
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.75rem;
  padding: 0.5rem 1.5rem;
}
.canje-modal-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--nx-line);
}
.btn-canje-ok {
  width: 100%;
  background: var(--nx-ok-soft);
  border: 1px solid var(--nx-ok-line);
  border-radius: 0.75rem;
  color: var(--nx-ok);
  font-weight: 600;
  font-size: 0.9rem;
  padding: 0.7rem;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-canje-ok:hover { background: var(--nx-ok-soft); }

.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style>
