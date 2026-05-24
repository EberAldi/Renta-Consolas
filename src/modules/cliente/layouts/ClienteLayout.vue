<template>
  <div class="cliente-root">
    <div class="bg-grid" />

    <!-- Top Navbar -->
    <nav class="cliente-nav">
      <div class="nav-left">
        <button class="nav-hamburger d-md-none" @click="menuOpen = !menuOpen">
          <font-awesome-icon :icon="menuOpen ? 'times' : 'bars'" />
        </button>
        <div class="nav-brand">
          <font-awesome-icon icon="gamepad" style="color: #f0ffc3" />
          <span>NXSUS</span>
        </div>
      </div>

      <!-- Desktop links -->
      <div class="nav-links d-none d-md-flex">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link-item"
          :class="{ 'nav-link-active': $route.path === item.to }"
        >
          <font-awesome-icon :icon="item.icon" class="me-2" />
          {{ item.label }}
        </router-link>
      </div>

      <div class="nav-right">
        <div class="nav-user">
          <div class="user-avatar">
            <font-awesome-icon icon="user" style="font-size: 0.75rem" />
          </div>
          <span class="user-name d-none d-md-block">{{ store.user?.nombre ?? 'Cliente' }}</span>
        </div>
        <div class="points-badge d-none d-md-flex">
          <font-awesome-icon icon="tag" style="color: #f0ffc3; font-size: 0.75rem" />
          <span>{{ store.puntos }} pts</span>
        </div>
        <button class="btn-logout" @click="store.logout($router)">
          <font-awesome-icon icon="sign-out-alt" />
        </button>
      </div>
    </nav>

    <!-- Mobile menu -->
    <transition name="slide-down">
      <div v-if="menuOpen" class="mobile-menu">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="mobile-link"
          :class="{ 'mobile-link-active': $route.path === item.to }"
          @click="menuOpen = false"
        >
          <font-awesome-icon :icon="item.icon" class="me-2" />
          {{ item.label }}
        </router-link>
        <div class="mobile-divider" />
        <div class="mobile-info">
          <span>{{ store.puntos }} puntos acumulados</span>
        </div>
      </div>
    </transition>

    <!-- Page content -->
    <main class="cliente-main">
      <RouterView />
    </main>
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
      menuOpen: false,
      navItems: [
        { to: '/cliente/inicio',        icon: 'home',          label: 'Inicio' },
        { to: '/cliente/nueva-reserva', icon: 'plus',          label: 'Nueva reserva' },
        { to: '/cliente/mis-reservas',  icon: 'clock',         label: 'Mis reservas' },
        { to: '/cliente/mis-puntos',    icon: 'tag',           label: 'Mis puntos' },
      ],
    }
  },
  mounted() {
    this.store.fetchPuntos()
  },
}
</script>

<style scoped>
.cliente-root {
  min-height: 100vh;
  background-color: #0d0d1a;
  position: relative;
}
.bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(156,207,255,0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(156,207,255,0.045) 1px, transparent 1px);
  background-size: 44px 44px;
  pointer-events: none;
  z-index: 0;
}

/* Nav */
.cliente-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  height: 60px;
  background: rgba(13,13,26,0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(156,207,255,0.1);
}

.nav-left { display: flex; align-items: center; gap: 0.75rem; }
.nav-brand { display: flex; align-items: center; gap: 0.5rem; font-weight: 900; font-size: 1.1rem; letter-spacing: 0.1em; color: #fff; }

.nav-hamburger {
  background: none; border: none; color: rgba(255,255,255,0.6);
  font-size: 1.1rem; padding: 0.25rem; cursor: pointer;
  transition: color 0.2s;
}
.nav-hamburger:hover { color: #fff; }

.nav-links { display: flex; align-items: center; gap: 0.25rem; }
.nav-link-item {
  display: flex; align-items: center;
  padding: 0.4rem 0.85rem;
  border-radius: 0.5rem;
  font-size: 0.875rem; font-weight: 500;
  color: rgba(255,255,255,0.55);
  text-decoration: none;
  transition: color 0.2s, background 0.2s;
}
.nav-link-item:hover { color: #fff; background: rgba(255,255,255,0.06); }
.nav-link-active { color: #9ccfff !important; background: rgba(156,207,255,0.1) !important; }

.nav-right { display: flex; align-items: center; gap: 0.75rem; }
.nav-user { display: flex; align-items: center; gap: 0.5rem; }
.user-avatar {
  width: 30px; height: 30px;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: #fff;
}
.user-name { font-size: 0.85rem; font-weight: 600; color: rgba(255,255,255,0.8); }

.points-badge {
  display: flex; align-items: center; gap: 0.35rem;
  padding: 0.3rem 0.65rem;
  background: rgba(240,255,195,0.08);
  border: 1px solid rgba(240,255,195,0.2);
  border-radius: 2rem;
  font-size: 0.78rem; font-weight: 600; color: #f0ffc3;
}

.btn-logout {
  background: none; border: none;
  color: rgba(255,255,255,0.35);
  font-size: 1rem; padding: 0.3rem;
  cursor: pointer; transition: color 0.2s;
}
.btn-logout:hover { color: #ff6b6b; }

/* Mobile menu */
.mobile-menu {
  position: sticky;
  top: 60px;
  z-index: 99;
  background: rgba(13,13,26,0.97);
  border-bottom: 1px solid rgba(156,207,255,0.1);
  padding: 0.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.mobile-link {
  display: flex; align-items: center;
  padding: 0.65rem 0.85rem;
  border-radius: 0.5rem;
  font-size: 0.9rem; font-weight: 500;
  color: rgba(255,255,255,0.6);
  text-decoration: none;
  transition: color 0.2s, background 0.2s;
}
.mobile-link:hover { color: #fff; background: rgba(255,255,255,0.05); }
.mobile-link-active { color: #9ccfff; background: rgba(156,207,255,0.08); }
.mobile-divider { border: none; border-top: 1px solid rgba(255,255,255,0.07); margin: 0.25rem 0; }
.mobile-info { font-size: 0.78rem; color: #f0ffc3; padding: 0.35rem 0.85rem 0.5rem; opacity: 0.8; }

/* Transition */
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.2s ease; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-8px); }

/* Main */
.cliente-main {
  position: relative;
  z-index: 1;
  padding: 2rem 1.5rem;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}
</style>
