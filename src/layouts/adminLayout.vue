<template>
  <div class="nx-panel shell">
    <aside class="sidebar" :class="{ 'sidebar--closed': !sidebarOpen }">
      <router-link to="/dashboard" class="nx-wordmark brand">{{ sidebarOpen ? 'NXSUS' : 'NX' }}</router-link>

      <nav class="nav" aria-label="Panel">
        <div class="nav-group">
          <router-link
            v-for="item in menuGeneralFiltrado"
            :key="item.to"
            :to="item.to"
            class="nav-item"
            :class="{ 'nav-item--active': $route.path === item.to }"
            :aria-current="$route.path === item.to ? 'page' : undefined"
            :title="sidebarOpen ? undefined : item.label"
          >
            <font-awesome-icon :icon="item.icon" class="nav-icon" />
            <span v-if="sidebarOpen">{{ item.label }}</span>
          </router-link>
        </div>

        <div v-if="isAdmin" class="nav-group">
          <p v-if="sidebarOpen" class="nav-label">Administración</p>
          <router-link
            v-for="item in menuAdmin"
            :key="item.to"
            :to="item.to"
            class="nav-item"
            :class="{ 'nav-item--active': $route.path === item.to }"
            :aria-current="$route.path === item.to ? 'page' : undefined"
            :title="sidebarOpen ? undefined : item.label"
          >
            <font-awesome-icon :icon="item.icon" class="nav-icon" />
            <span v-if="sidebarOpen">{{ item.label }}</span>
          </router-link>
        </div>
      </nav>

      <footer class="account">
        <div v-if="sidebarOpen">
          <p class="account-name">{{ authStore.user?.nombre ?? authStore.user?.email ?? 'Usuario' }}</p>
          <p class="account-role">{{ roleBadge }}</p>
        </div>
        <button type="button" class="nav-item" :title="sidebarOpen ? undefined : 'Cerrar sesión'" @click="authStore.logout($router)">
          <font-awesome-icon icon="sign-out-alt" class="nav-icon" />
          <span v-if="sidebarOpen">Cerrar sesión</span>
        </button>
      </footer>
    </aside>

    <div class="content">
      <header class="topbar">
        <button
          type="button"
          class="toggle"
          :aria-label="sidebarOpen ? 'Contraer menú' : 'Expandir menú'"
          :aria-expanded="sidebarOpen"
          @click="sidebarOpen = !sidebarOpen"
        >
          <font-awesome-icon icon="bars" />
        </button>
        <span v-if="$route.meta?.title">{{ $route.meta.title }}</span>
        <time class="clock" :datetime="currentTime">{{ currentTime }}</time>
      </header>

      <main class="page">
        <RouterView />
      </main>
    </div>
  </div>

  <PosModal />
</template>

<script>
import { useAuthStore } from '@/modules/login/store/authStore'
import PosModal from '@/modules/admin/pos/components/posSimple.vue'

export default {
  components: { PosModal },
  setup() {
    const authStore = useAuthStore()
    authStore.init()
    return { authStore }
  },
  data() {
    return {
      sidebarOpen: window.innerWidth >= 992,
      currentTime: '',
      menuGeneral: [
        { to: '/dashboard',  icon: 'chart-bar',   label: 'Dashboard',  roles: ['admin','empleado'] },
        { to: '/consolas',   icon: 'gamepad',      label: 'Consolas',   roles: ['admin','empleado'] },
        { to: '/sesiones',   icon: 'stopwatch',    label: 'Sesiones',   roles: ['admin','empleado'] },
        { to: '/canjes',     icon: 'qrcode',       label: 'Canjear QR', roles: ['admin','empleado'] },
        { to: '/productos',  icon: 'hamburger',    label: 'Productos',  roles: ['admin','empleado'] },
        { to: '/games',      icon: 'compact-disc', label: 'Juegos',     roles: ['admin'] },
      ],
      menuAdmin: [
        { to: '/sesiones/historial',     icon: 'history',        label: 'Historial sesiones' },
        { to: '/reportes/ventas',        icon: 'file-alt',       label: 'Ventas' },
        { to: '/reportes/reservaciones', icon: 'calendar-check', label: 'Reservaciones' },
        { to: '/reportes/usuarios',      icon: 'medal',          label: 'Usuarios / Puntos' },
        { to: '/usuarios',               icon: 'users',          label: 'Usuarios' },
      ],
    }
  },
  computed: {
    isAdmin() {
      return this.authStore.user?.role === 'admin'
    },
    roleBadge() {
      return this.authStore.user?.role === 'admin' ? 'Administrador' : 'Empleado'
    },
    menuGeneralFiltrado() {
      const role = this.authStore.user?.role ?? 'empleado'
      return this.menuGeneral.filter((item) => !item.roles || item.roles.includes(role))
    },
  },
  mounted() {
    this.updateTime()
    this.timer = setInterval(this.updateTime, 1000)
  },
  beforeUnmount() {
    clearInterval(this.timer)
  },
  methods: {
    updateTime() {
      this.currentTime = new Date().toLocaleTimeString()
    },
  },
}
</script>

<style scoped>
.shell { display: flex; height: 100vh; overflow: hidden; background: var(--nx-bg); }

.sidebar { display: flex; flex-direction: column; flex: none; width: 248px; background: var(--nx-deep); border-right: 1px solid var(--nx-line); }
.sidebar--closed { width: 64px; }
.brand { display: flex; align-items: center; flex: none; height: 64px; padding-inline: 24px; }
.sidebar--closed .brand { justify-content: center; padding-inline: 0; }

.nav { display: flex; flex: 1; flex-direction: column; flex-wrap: nowrap; gap: 24px; padding: 8px 12px; overflow-y: auto; }
.nav-group { display: flex; flex-direction: column; gap: 2px; }
.nav-label { margin: 0 0 8px; padding-inline: 12px; font-size: 0.8125rem; color: var(--nx-muted); }
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 36px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--nx-radius);
  background: none;
  color: var(--nx-text-2);
  font: 400 0.9375rem var(--nx-font);
  text-align: left;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 150ms var(--nx-ease), color 150ms var(--nx-ease);
}
.nav-item:hover { color: var(--nx-text); background: var(--nx-card); }
.nav-item--active, .nav-item--active:hover { color: var(--nx-text); background: var(--nx-raised); font-weight: 500; }
.nav-icon { flex: none; width: 16px; height: 16px; }
.sidebar--closed .nav-item { justify-content: center; padding: 0; }

.account { padding: 16px 12px; border-top: 1px solid var(--nx-line); }
.account p { margin: 0; padding-inline: 12px; overflow: hidden; text-overflow: ellipsis; }
.account-name { font-size: 0.9375rem; font-weight: 500; }
.account .account-role { padding-bottom: 8px; font-size: 0.8125rem; color: var(--nx-muted); }

.content { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.topbar { display: flex; align-items: center; gap: 12px; flex: none; height: 64px; padding-inline: 24px; border-bottom: 1px solid var(--nx-line); color: var(--nx-text-2); }
.toggle { width: 40px; height: 40px; margin-left: -12px; border: 0; border-radius: var(--nx-radius); background: none; color: var(--nx-text-2); }
.toggle:hover { color: var(--nx-text); background: var(--nx-raised); }
.clock { margin-left: auto; font-variant-numeric: tabular-nums; }
.page { flex: 1; overflow: auto; padding: 32px; }
.page > * { max-width: 1440px; margin-inline: auto; }

@media (max-width: 575px) {
  .page { padding: 20px 16px; }
  .topbar { padding-inline: 16px; }
  .sidebar--closed { width: 52px; }
  .sidebar--closed .nav { padding-inline: 8px; }
  .sidebar--closed .account { padding-inline: 8px; }
}
</style>
