<template>
  <div class="nx-panel shell">
    <header class="topbar">
      <div class="topbar-inner">
        <router-link to="/cliente/inicio" class="nx-wordmark">NXSUS</router-link>

        <nav class="links" aria-label="Tu cuenta">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="link"
            :class="{ 'link--active': $route.path === item.to }"
            :aria-current="$route.path === item.to ? 'page' : undefined"
          >{{ item.label }}</router-link>
        </nav>

        <div class="account">
          <span class="points"><b>{{ store.puntos }}</b> puntos</span>
          <span class="name">{{ store.user?.nombre ?? 'Cliente' }}</span>
          <button type="button" class="logout" @click="store.logout($router)">Salir</button>
        </div>
      </div>
    </header>

    <main class="page">
      <RouterView />
    </main>

    <nav class="tabs" aria-label="Tu cuenta">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="tab"
        :class="{ 'tab--active': $route.path === item.to }"
        :aria-current="$route.path === item.to ? 'page' : undefined"
      >
        <font-awesome-icon :icon="item.icon" />
        {{ item.short }}
      </router-link>
    </nav>
  </div>
</template>

<script>
import { useClienteStore } from '../store/clienteStore'

export default {
  name: 'ClienteLayout',
  setup() {
    return { store: useClienteStore() }
  },
  data() {
    return {
      navItems: [
        { to: '/cliente/inicio',        icon: 'home',          label: 'Inicio', short: 'Inicio' },
        { to: '/cliente/nueva-reserva', icon: 'plus',          label: 'Nueva reserva', short: 'Reservar' },
        { to: '/cliente/mis-reservas',  icon: 'clock',         label: 'Mis reservas', short: 'Reservas' },
        { to: '/cliente/mis-puntos',    icon: 'tag',           label: 'Mis puntos', short: 'Puntos' },
      ],
    }
  },
  created() {
    if (!this.store.user) this.store.init()
  },
  mounted() {
    this.store.fetchPuntos()
  },
}
</script>

<style scoped>
.shell { min-height: 100vh; background: var(--nx-bg); }
.topbar { position: sticky; top: 0; z-index: 100; background: var(--nx-bg); border-bottom: 1px solid var(--nx-line); }
.topbar-inner { display: flex; align-items: center; gap: 32px; max-width: 1024px; height: 64px; margin-inline: auto; padding-inline: 32px; }

.links { display: flex; gap: 4px; margin-right: auto; }
.link { padding: 8px 12px; border-radius: var(--nx-radius); color: var(--nx-text-2); font-size: 0.9375rem; text-decoration: none; }
.link:hover { color: var(--nx-text); }
.link--active { color: var(--nx-text); background: var(--nx-raised); font-weight: 500; }

.account { display: flex; align-items: center; gap: 16px; font-size: 0.9375rem; white-space: nowrap; }
.points { color: var(--nx-text-2); }
.points b { color: var(--nx-text); font-weight: 500; font-variant-numeric: tabular-nums; }
.logout { min-height: 40px; padding: 0; border: 0; background: none; color: var(--nx-text-2); }
.logout:hover { color: var(--nx-text); text-decoration: underline; }

.page { max-width: 1024px; margin-inline: auto; padding: 40px 32px 64px; }
.tabs { display: none; }

@media (max-width: 767px) {
  .topbar-inner { padding-inline: 20px; }
  .links, .name { display: none; }
  .account { margin-left: auto; }
  .page { padding: 24px 20px 96px; }
  .tabs {
    position: fixed; inset: auto 0 0; z-index: 100;
    display: grid; grid-template-columns: repeat(4, 1fr);
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--nx-deep); border-top: 1px solid var(--nx-line);
  }
  .tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; min-height: 60px; color: var(--nx-text-2); font-size: 0.75rem; text-decoration: none; }
  .tab--active { color: var(--nx-text); font-weight: 500; box-shadow: inset 0 2px 0 var(--nx-accent); }
}
</style>
