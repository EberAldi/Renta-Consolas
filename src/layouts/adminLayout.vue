<template>
  <div class="d-flex vh-100 overflow-hidden" style="background-color: #0d0d1a">
    <!-- SIDEBAR -->
    <aside
      :class="sidebarOpen ? 'sidebar-open' : 'sidebar-closed'"
      class="sidebar d-flex flex-column shadow z-2 position-relative"
      style="background-color: #685aff"
    >
      <!-- Sidebar Header -->
      <header class="d-flex align-items-center justify-content-between px-3 py-4 border-bottom border-white border-opacity-25">
        <div v-if="sidebarOpen" class="d-flex align-items-center gap-3">
          <div class="sidebar-logo bg-white rounded-3 d-flex align-items-center justify-content-center shadow">
            <font-awesome-icon icon="gamepad" class="small" style="color: #685aff" />
          </div>
          <div class="lh-sm">
            <p class="fw-black text-white small mb-0">RENTA</p>
            <p class="text-white text-opacity-50 mb-0" style="font-size: 0.7rem">CONSOLAS</p>
          </div>
        </div>
        <div v-else class="w-100 d-flex justify-content-center">
          <div class="sidebar-logo bg-white rounded-3 d-flex align-items-center justify-content-center shadow">
            <font-awesome-icon icon="gamepad" class="small" style="color: #685aff" />
          </div>
        </div>
      </header>

      <!-- Sidebar Nav -->
      <nav class="flex-grow-1 py-3 px-2 overflow-auto d-flex flex-column gap-1">

        <!-- Sección general -->
        <p v-if="sidebarOpen" class="nav-section-label">General</p>
        <router-link
          v-for="item in menuGeneralFiltrado"
          :key="item.to"
          :to="item.to"
          class="nav-item-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none position-relative nav-group"
          :class="$route.path === item.to ? 'nav-active fw-semibold' : 'text-white text-opacity-75 nav-inactive'"
          :style="$route.path === item.to ? 'background-color: #F0FFC3;' : ''"
        >
          <font-awesome-icon :icon="item.icon" class="shrink-0" style="width: 20px" />
          <span v-if="sidebarOpen" class="small text-truncate">{{ item.label }}</span>
          <div v-if="!sidebarOpen"
               class="nav-tooltip position-absolute text-white small px-2 py-1 rounded-2 text-nowrap shadow"
               style="background-color: #685aff; border: 1px solid rgba(255,255,255,0.2); left: 56px; z-index: 50">
            {{ item.label }}
          </div>
        </router-link>

        <!-- Sección admin -->
        <template v-if="isAdmin">
          <p v-if="sidebarOpen" class="nav-section-label mt-3">Administración</p>
          <div v-else class="nav-divider" />
          <router-link
            v-for="item in menuAdmin"
            :key="item.to"
            :to="item.to"
            class="nav-item-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none position-relative nav-group"
            :class="$route.path === item.to ? 'nav-active fw-semibold' : 'text-white text-opacity-75 nav-inactive'"
            :style="$route.path === item.to ? 'background-color: #F0FFC3;' : ''"
          >
            <font-awesome-icon :icon="item.icon" class="shrink-0" style="width: 20px" />
            <span v-if="sidebarOpen" class="small text-truncate">{{ item.label }}</span>
            <div v-if="!sidebarOpen"
                 class="nav-tooltip position-absolute text-white small px-2 py-1 rounded-2 text-nowrap shadow"
                 style="background-color: #685aff; border: 1px solid rgba(255,255,255,0.2); left: 56px; z-index: 50">
              {{ item.label }}
            </div>
          </router-link>
        </template>

      </nav>

      <!-- Sidebar Footer -->
      <footer class="p-2 border-top border-white border-opacity-25">
        <div
          v-if="sidebarOpen"
          class="d-flex align-items-center gap-3 px-2 py-2 mb-2 rounded-3"
          style="background-color: rgba(255,255,255,0.1)"
        >
          <div
            class="rounded-circle d-flex align-items-center justify-content-center shrink"
            style="background-color: #9ccfff; width: 32px; height: 32px"
          >
            <font-awesome-icon icon="user" class="small" style="color: #685aff" />
          </div>
          <div class="overflow-hidden">
            <p class="small fw-bold text-white text-truncate mb-0">
              {{ authStore.user?.nombre ?? 'Usuario' }}
            </p>
            <p class="text-white text-opacity-50 mb-0" style="font-size: 0.7rem">
              {{ roleBadge }}
            </p>
          </div>
        </div>
        <button
          @click="authStore.logout($router)"
          class="btn w-100 d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-white text-opacity-75 btn-logout"
        >
          <font-awesome-icon icon="sign-out-alt" class="shrink-0" style="width: 20px" />
          <span v-if="sidebarOpen" class="small fw-medium">Cerrar Sesión</span>
        </button>
      </footer>
    </aside>

    <!-- MAIN CONTENT -->
    <div class="flex-grow-1 d-flex flex-column overflow-hidden" style="min-width: 0">
      <!-- Top Header -->
      <header class="px-4 py-3 d-flex align-items-center justify-content-between" style="background: rgba(13,13,26,0.9); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(104,90,255,0.18);">
        <div class="d-flex align-items-center gap-3">
          <button
            @click="sidebarOpen = !sidebarOpen"
            class="btn p-0 text-decoration-none"
            style="color: rgba(255,255,255,0.5); background: none; border: none;"
          >
            <font-awesome-icon :icon="sidebarOpen ? 'times' : 'bars'" class="fs-5" />
          </button>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-0 small">
              <li class="breadcrumb-item">
                <router-link to="/dashboard" class="text-decoration-none" style="color: rgba(255,255,255,0.4)">
                  Inicio
                </router-link>
              </li>
              <li v-if="$route.meta?.title" class="breadcrumb-item active fw-semibold" style="color: #9ccfff">
                {{ $route.meta.title }}
              </li>
            </ol>
          </nav>
        </div>
        <div class="d-flex align-items-center gap-3">
          <time
            :datetime="currentTime"
            class="small font-monospace d-none d-md-block px-3 py-1 rounded-2"
            style="color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08)"
          >
            {{ currentTime }}
          </time>
          <div
            class="d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
            style="background: rgba(240,255,195,0.08); border: 1px solid rgba(240,255,195,0.2)"
          >
            <div
              class="rounded-circle d-flex align-items-center justify-content-center"
              style="background-color: #685aff; width: 24px; height: 24px"
            >
              <font-awesome-icon icon="user" class="text-white" style="font-size: 0.65rem" />
            </div>
            <span class="small fw-semibold d-none d-md-block" style="color: #f0ffc3">
              {{ authStore.user?.nombre ?? 'Usuario' }}
            </span>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-grow-1 overflow-auto p-4">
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
      sidebarOpen: true,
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
.sidebar {
  transition: width 0.3s ease;
  overflow: hidden;
}
.sidebar-open  { width: 256px; }
.sidebar-closed { width: 64px; }

.sidebar-logo {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.nav-active { color: #685aff !important; }
.nav-inactive:hover {
  color: #fff !important;
  background-color: rgba(255, 255, 255, 0.1) !important;
}

.nav-group .nav-tooltip {
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
  top: 50%;
  transform: translateY(-50%);
}
.nav-group:hover .nav-tooltip { opacity: 1; }

.btn-logout { transition: background-color 0.2s, color 0.2s; }
.btn-logout:hover {
  background-color: rgba(255, 91, 91, 0.8) !important;
  color: #fff !important;
  opacity: 1;
}

.nav-section-label {
  font-size: 0.65rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.08em;
  color: rgba(255,255,255,0.3);
  margin: 0 0.75rem 0.25rem;
  padding: 0;
}
.nav-divider {
  height: 1px;
  background: rgba(255,255,255,0.15);
  margin: 0.5rem 0.75rem;
}
</style>
