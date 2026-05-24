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
      <div class="balance-icon">
        <font-awesome-icon icon="tag" />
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
          <div class="how-icon"><font-awesome-icon icon="user-plus" /></div>
          <div>
            <p class="how-title">Registro</p>
            <p class="how-desc">Recibiste <strong>50 pts</strong> al crear tu cuenta</p>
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

    <!-- History -->
    <section class="section-card">
      <h2 class="section-title mb-3">Historial de puntos</h2>

      <div v-if="isLoading" class="empty-state">
        <div class="spinner-border" style="color: #9ccfff; width: 1.5rem; height: 1.5rem;" />
      </div>

      <div v-else-if="store.historialPuntos.length === 0" class="empty-state">
        <font-awesome-icon icon="tag" class="empty-icon" />
        <p class="empty-text">Aún no tienes movimientos de puntos</p>
      </div>

      <div v-else class="historial-list">
        <div v-for="(item, i) in store.historialPuntos" :key="i" class="historial-row">
          <div class="historial-left">
            <div class="historial-dot" :class="item.puntos > 0 ? 'dot-plus' : 'dot-minus'" />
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
</template>

<script>
import { useClienteStore } from '../store/clienteStore'

export default {
  name: 'MisPuntos',
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return { isLoading: false }
  },
  async mounted() {
    this.isLoading = true
    await this.store.fetchPuntos()
    this.isLoading = false
  },
  methods: {
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    },
  },
}
</script>

<style scoped>
.page-title { font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0 0 0.3rem; }
.page-sub   { font-size: 0.9rem; color: rgba(255,255,255,0.4); margin: 0; }

/* Balance hero */
.balance-hero {
  display: flex; align-items: center; justify-content: space-between;
  padding: 2rem 2.25rem;
  background: linear-gradient(135deg, rgba(240,255,195,0.08) 0%, rgba(104,90,255,0.1) 100%);
  border: 1px solid rgba(240,255,195,0.2);
  border-radius: 1rem;
}
.balance-label { font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.08em; color: rgba(255,255,255,0.45); margin: 0 0 0.4rem; }
.balance-value { font-size: 3.5rem; font-weight: 900; color: #f0ffc3; line-height: 1; margin: 0 0 0.5rem; }
.balance-unit  { font-size: 1.5rem; font-weight: 600; opacity: 0.7; }
.balance-hint  { font-size: 0.82rem; color: rgba(255,255,255,0.4); margin: 0; }
.balance-icon  {
  font-size: 4rem; color: rgba(240,255,195,0.15);
  flex-shrink: 0;
}

/* How to earn */
.section-title { font-size: 1rem; font-weight: 700; color: #fff; margin: 0; }
.how-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; }
.how-card {
  display: flex; gap: 0.85rem; align-items: flex-start;
  padding: 1.1rem 1.25rem;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.75rem;
}
.how-icon {
  width: 36px; height: 36px;
  background: rgba(240,255,195,0.1); border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #f0ffc3; flex-shrink: 0;
}
.how-title { font-size: 0.875rem; font-weight: 700; color: #fff; margin: 0 0 0.25rem; }
.how-desc  { font-size: 0.8rem; color: rgba(255,255,255,0.45); margin: 0; line-height: 1.5; }
.how-desc strong { color: #f0ffc3; }

/* Section card */
.section-card {
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem;
  padding: 1.5rem;
}

/* Empty */
.empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 3rem 1rem; }
.empty-icon  { font-size: 2.5rem; color: rgba(255,255,255,0.1); }
.empty-text  { font-size: 0.9rem; color: rgba(255,255,255,0.35); margin: 0; }

/* History */
.historial-list { display: flex; flex-direction: column; }
.historial-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}
.historial-row:last-child { border-bottom: none; }
.historial-left { display: flex; align-items: center; gap: 0.85rem; }
.historial-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.dot-plus  { background: #6dffaa; box-shadow: 0 0 6px rgba(109,255,170,0.4); }
.dot-minus { background: #ff6b6b; box-shadow: 0 0 6px rgba(255,107,107,0.4); }
.historial-concepto { font-size: 0.875rem; font-weight: 600; color: #fff; margin: 0 0 0.1rem; }
.historial-fecha    { font-size: 0.75rem; color: rgba(255,255,255,0.35); margin: 0; }
.historial-pts { font-size: 0.9rem; font-weight: 700; white-space: nowrap; }
.pts-plus  { color: #6dffaa; }
.pts-minus { color: #ff6b6b; }
</style>
