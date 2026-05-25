<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-black fs-4 mb-0 d-flex align-items-center gap-3" style="color: #fff">
          <div class="rounded-3 d-flex align-items-center justify-content-center"
               style="background: #685aff; width: 40px; height: 40px; flex-shrink: 0">
            <font-awesome-icon icon="users" class="text-white small" />
          </div>
          Usuarios
        </h1>
        <p class="small mt-1 mb-0" style="color: rgba(255,255,255,0.4)">Gestión de cuentas y roles del sistema</p>
      </div>
      <button
        class="btn btn-sm fw-bold text-white rounded-3 d-flex align-items-center gap-2"
        style="background-color: #685aff"
        @click="abrirModal"
      >
        <font-awesome-icon icon="plus" />
        Nuevo usuario
      </button>
    </header>

    <!-- Stats pills -->
    <div class="d-flex gap-3 flex-wrap">
      <div class="stat-pill">
        <span style="color: rgba(255,255,255,0.45)">Total</span>
        <span class="fw-black" style="color: #685aff">{{ store.usuarios.length }}</span>
      </div>
      <div class="stat-pill">
        <span style="color: rgba(255,255,255,0.45)">Admins</span>
        <span class="fw-black" style="color: #f0ffc3">{{ contarRol('admin') }}</span>
      </div>
      <div class="stat-pill">
        <span style="color: rgba(255,255,255,0.45)">Empleados</span>
        <span class="fw-black" style="color: #9ccfff">{{ contarRol('empleado') }}</span>
      </div>
    </div>

    <!-- Table -->
    <section class="tabla-section">
      <div class="table-responsive">
        <table class="table align-middle mb-0">
          <thead>
            <tr>
              <th class="th-cell">Usuario</th>
              <th class="th-cell d-none d-md-table-cell">Email</th>
              <th class="th-cell">Rol</th>
              <th class="th-cell d-none d-lg-table-cell">Registrado</th>
              <th class="th-cell text-end">Acciones</th>
            </tr>
          </thead>

          <tbody v-if="store.isLoading">
            <tr v-for="n in 5" :key="n">
              <td colspan="5" class="px-4 py-3">
                <div class="skeleton" style="height: 14px; border-radius: 6px" />
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr v-for="u in store.usuarios" :key="u.id" class="tabla-row">
              <td class="td-cell">
                <div class="d-flex align-items-center gap-3">
                  <div class="avatar-circle" :style="{ background: avatarColor(u.role) }">
                    {{ iniciales(u.name ?? u.nombre ?? '?') }}
                  </div>
                  <div>
                    <p class="fw-bold small mb-0 td-primary">{{ u.name ?? u.nombre }}</p>
                    <p class="mb-0 td-muted" style="font-size: 0.7rem">ID #{{ u.id }}</p>
                  </div>
                </div>
              </td>
              <td class="td-cell td-secondary d-none d-md-table-cell" style="font-size: 0.875rem">
                {{ u.email }}
              </td>
              <td class="td-cell">
                <span class="badge fw-bold px-3 py-2" :style="badgeRol(u.role)">
                  {{ u.role === 'admin' ? 'Administrador' : 'Empleado' }}
                </span>
              </td>
              <td class="td-cell td-muted d-none d-lg-table-cell" style="font-size: 0.8rem">
                {{ formatFecha(u.createdAt) }}
              </td>
              <td class="td-cell text-end">
                <button
                  class="btn-trash"
                  @click="store.eliminarUsuario(u.id)"
                  title="Eliminar usuario"
                >
                  <font-awesome-icon icon="trash" />
                </button>
              </td>
            </tr>

            <tr v-if="store.usuarios.length === 0">
              <td colspan="5">
                <div class="empty-state">
                  <div class="empty-icon-wrap">
                    <font-awesome-icon icon="users" />
                  </div>
                  <p class="empty-title">Sin usuarios registrados</p>
                  <p class="empty-sub">Crea el primer usuario con el botón de arriba</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Modal crear usuario -->
    <Teleport to="body">
      <div v-if="modalAbierto" class="modal-backdrop" @click.self="cerrarModal">
        <div class="modal-card">

          <header class="d-flex align-items-center justify-content-between mb-4">
            <h2 class="fw-black fs-5 mb-0" style="color: #fff">Nuevo usuario</h2>
            <button class="btn-close-dark" @click="cerrarModal">
              <font-awesome-icon icon="times" />
            </button>
          </header>

          <form @submit.prevent="handleCrear" class="d-flex flex-column gap-3">
            <div>
              <label class="form-label-dark">Nombre completo</label>
              <input v-model="form.name" type="text" class="dark-input" placeholder="Juan Pérez" required />
            </div>
            <div>
              <label class="form-label-dark">Correo electrónico</label>
              <input v-model="form.email" type="email" class="dark-input" placeholder="correo@ejemplo.com" required />
            </div>
            <div>
              <label class="form-label-dark">Contraseña</label>
              <input v-model="form.password" type="password" class="dark-input" placeholder="Mínimo 8 caracteres" required minlength="8" />
            </div>
            <div>
              <label class="form-label-dark">Rol</label>
              <div class="d-flex gap-2 mt-1">
                <button
                  v-for="r in roles" :key="r.value"
                  type="button"
                  class="btn btn-sm fw-bold flex-grow-1 rounded-3"
                  :style="form.role === r.value
                    ? { backgroundColor: r.color, borderColor: r.color, color: '#0d0d1a' }
                    : { background: 'rgba(255,255,255,0.05)', borderColor: r.color, color: r.color }"
                  @click="form.role = r.value"
                >
                  {{ r.label }}
                </button>
              </div>
            </div>

            <div class="d-flex gap-2 mt-2">
              <button type="button" class="btn flex-grow-1 fw-semibold rounded-3"
                      style="background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.1)"
                      @click="cerrarModal">
                Cancelar
              </button>
              <button type="submit" class="btn flex-grow-1 fw-bold rounded-3 text-white"
                      style="background: #685aff"
                      :disabled="store.isLoading">
                <span v-if="store.isLoading" class="spinner-border spinner-border-sm me-2" />
                Crear usuario
              </button>
            </div>
          </form>

        </div>
      </div>
    </Teleport>

  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useUsuariosStore } from '../stores/usuariosStore'

export default {
  name: 'UsuariosView',
  setup() {
    const store = useUsuariosStore()
    onMounted(() => store.fetchUsuarios())
    return { store }
  },
  data() {
    return {
      modalAbierto: false,
      form: { name: '', email: '', password: '', role: 'empleado' },
      roles: [
        { label: 'Empleado',       value: 'empleado', color: '#9ccfff' },
        { label: 'Administrador',  value: 'admin',    color: '#f0ffc3' },
      ],
    }
  },
  methods: {
    abrirModal() {
      this.form = { name: '', email: '', password: '', role: 'empleado' }
      this.modalAbierto = true
    },
    cerrarModal() { this.modalAbierto = false },
    async handleCrear() {
      const ok = await this.store.crearUsuario(this.form)
      if (ok) this.modalAbierto = false
    },
    contarRol(rol) {
      return this.store.usuarios.filter((u) => u.role === rol).length
    },
    iniciales(nombre) {
      return nombre.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
    },
    avatarColor(role) {
      return role === 'admin'
        ? 'linear-gradient(135deg, #f0ffc3, #6dffaa)'
        : 'linear-gradient(135deg, #685aff, #9ccfff)'
    },
    badgeRol(role) {
      if (role === 'admin')
        return { background: 'rgba(240,255,195,0.12)', color: '#f0ffc3', border: '1px solid rgba(240,255,195,0.25)' }
      return { background: 'rgba(156,207,255,0.12)', color: '#9ccfff', border: '1px solid rgba(156,207,255,0.25)' }
    },
    formatFecha(fecha) {
      if (!fecha) return '—'
      return new Date(fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
    },
  },
}
</script>

<style scoped>
.stat-pill {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 2rem;
  font-size: 0.85rem;
}

.avatar-circle {
  width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.7rem; font-weight: 900; color: #0d0d1a;
}

/* Table container */
.tabla-section {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table background */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: #fff;
  --bs-table-border-color: rgba(255,255,255,0.05);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: #fff;
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(255,255,255,0.55);
  background: rgba(104,90,255,0.08);
  border: none !important;
  border-bottom: 1px solid rgba(104,90,255,0.2) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell {
  padding: 0.9rem 1rem;
  border-color: rgba(255,255,255,0.04) !important;
  white-space: nowrap;
}
.td-primary  { color: #fff; }
.td-secondary { color: rgba(255,255,255,0.6); }
.td-muted    { color: rgba(255,255,255,0.35); }

/* Row hover — inset left accent */
.tabla-row { transition: background 0.15s, box-shadow 0.15s; }
.tabla-row:hover {
  background: rgba(104,90,255,0.07) !important;
  box-shadow: inset 3px 0 0 #685aff;
}

/* Trash button */
.btn-trash {
  padding: 0.35rem 0.7rem;
  background: rgba(255,107,107,0.08);
  border: 1px solid rgba(255,107,107,0.2);
  border-radius: 0.5rem;
  color: #ff6b6b;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.btn-trash:hover {
  background: rgba(255,107,107,0.18);
  border-color: rgba(255,107,107,0.5);
}

/* Empty state */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: rgba(104,90,255,0.1);
  border: 1px solid rgba(104,90,255,0.2);
  display: flex; align-items: center; justify-content: center;
  color: #685aff; font-size: 1.5rem;
  margin-bottom: 1rem;
}
.empty-title {
  font-size: 0.95rem; font-weight: 700;
  color: rgba(255,255,255,0.5); margin: 0 0 0.35rem;
}
.empty-sub {
  font-size: 0.8rem; color: rgba(255,255,255,0.25); margin: 0;
}

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 1050;
  background: rgba(5,5,15,0.75);
  backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.modal-card {
  width: 100%; max-width: 460px;
  background: #12122a;
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 1rem;
  padding: 1.75rem;
  box-shadow: 0 24px 60px rgba(0,0,0,0.6);
}
.btn-close-dark {
  background: none; border: none; padding: 0.25rem;
  color: rgba(255,255,255,0.4); font-size: 1rem; cursor: pointer;
  transition: color 0.2s;
}
.btn-close-dark:hover { color: #fff; }

.form-label-dark {
  display: block; margin-bottom: 0.4rem;
  font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.5);
}
.dark-input {
  display: block; width: 100%;
  padding: 0.55rem 0.85rem; font-size: 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.5rem; color: #fff; outline: none;
  transition: border-color 0.2s;
}
.dark-input:focus { border-color: #685aff; box-shadow: 0 0 0 3px rgba(104,90,255,0.2); }
.dark-input::placeholder { color: rgba(255,255,255,0.25); }

/* Skeleton */
.skeleton {
  background: linear-gradient(90deg,
    rgba(255,255,255,0.04) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.04) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
