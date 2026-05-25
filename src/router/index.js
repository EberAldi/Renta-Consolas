import { createRouter, createWebHistory } from 'vue-router'
import LayoutMain from '@/layouts/adminLayout.vue'

function getAdminRole() {
  try {
    const token = localStorage.getItem('token')
    if (!token) return 'empleado'
    const payload = JSON.parse(atob(token.split('.')[1]))
    // acepta role, rol, tipo o userRole — si ninguno existe, trata como empleado
    return payload.role ?? payload.rol ?? payload.tipo ?? payload.userRole ?? 'empleado'
  } catch {
    return 'empleado'
  }
}

function isAdminAuthenticated() {
  return !!localStorage.getItem('token')
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: () => import('../modules/landing/views/LandingView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../modules/login/views/login.vue'),
    },
    {
      path: '/auth/callback',
      name: 'auth-callback',
      component: () => import('../modules/auth/views/AuthCallback.vue'),
    },
    {
      path: '/login-cliente',
      name: 'login-cliente',
      component: () => import('../modules/cliente/views/LoginCliente.vue'),
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('../modules/registro/views/RegisterView.vue'),
    },
    {
      path: '/cliente',
      component: () => import('../modules/cliente/layouts/ClienteLayout.vue'),
      children: [
        { path: '', redirect: '/cliente/inicio' },
        {
          path: 'inicio',
          name: 'cliente-inicio',
          component: () => import('../modules/cliente/views/ClienteHome.vue'),
        },
        {
          path: 'nueva-reserva',
          name: 'cliente-nueva-reserva',
          component: () => import('../modules/cliente/views/NuevaReserva.vue'),
        },
        {
          path: 'mis-reservas',
          name: 'cliente-mis-reservas',
          component: () => import('../modules/cliente/views/MisReservas.vue'),
        },
        {
          path: 'mis-puntos',
          name: 'cliente-mis-puntos',
          component: () => import('../modules/cliente/views/MisPuntos.vue'),
        },
      ],
    },
    {
      path: '/',
      component: LayoutMain,
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/modules/admin/consoles/views/dashboardView.vue'),
          meta: { title: 'Dashboard', roles: ['admin', 'empleado'] },
        },
        {
          path: 'consolas',
          name: 'consolas',
          component: () => import('../modules/admin/consoles/views/consolasView.vue'),
          meta: { title: 'Consolas', roles: ['admin', 'empleado'] },
        },
        {
          path: 'games',
          name: 'games',
          component: () => import('../modules/admin/games/views/dashboardGames.vue'),
          meta: { title: 'Juegos', roles: ['admin'] },
        },
        {
          path: 'pago-qr',
          name: 'pago-qr',
          component: () => import('../modules/admin/pagos/views/PagoQR.vue'),
          meta: { title: 'Pago QR', roles: ['admin', 'empleado'] },
        },
        {
          path: 'productos',
          name: 'productos',
          component: () => import('../modules/productos/views/productos.vue'),
          meta: { title: 'Productos', roles: ['admin', 'empleado'] },
        },
        {
          path: 'sesiones',
          name: 'sesiones',
          component: () => import('../modules/admin/consoles/components/SesionesActivas.vue'),
          meta: { title: 'Sesiones', roles: ['admin', 'empleado'] },
        },
        {
          path: 'sesiones/historial',
          name: 'sesiones-historial',
          component: () => import('../modules/admin/sesiones/views/HistorialSesiones.vue'),
          meta: { title: 'Historial de Sesiones', roles: ['admin'] },
        },
        {
          path: 'reportes/ventas',
          name: 'reportes-ventas',
          component: () => import('../modules/admin/reportes/views/ReportesVentas.vue'),
          meta: { title: 'Reporte de Ventas', roles: ['admin'] },
        },
        {
          path: 'reportes/reservaciones',
          name: 'reportes-reservaciones',
          component: () => import('../modules/admin/reportes/views/ReportesReservaciones.vue'),
          meta: { title: 'Reservaciones', roles: ['admin'] },
        },
        {
          path: 'reportes/usuarios',
          name: 'reportes-usuarios',
          component: () => import('../modules/admin/reportes/views/ReportesUsuarios.vue'),
          meta: { title: 'Reporte de Usuarios', roles: ['admin'] },
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: () => import('../modules/admin/usuarios/views/UsuariosView.vue'),
          meta: { title: 'Usuarios', roles: ['admin'] },
        },
        {
          path: 'canjes',
          name: 'canjes',
          component: () => import('../modules/admin/canjes/views/CanjesView.vue'),
          meta: { title: 'Canjear puntos', roles: ['admin', 'empleado'] },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth)
  if (!requiresAuth) return true

  if (!isAdminAuthenticated()) {
    return { name: 'login' }
  }

  const roles = to.meta.roles
  if (roles && roles.length > 0) {
    const role = getAdminRole()
    if (!roles.includes(role)) {
      // evita loop: si ya vamos a dashboard y sigue fallando, dejamos pasar
      if (to.name === 'dashboard') return true
      return { name: 'dashboard' }
    }
  }

  return true
})

export default router
