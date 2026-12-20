<template>
  <div class="d-flex flex-column gap-4">

    <!-- Header -->
    <header class="d-flex align-items-center justify-content-between flex-wrap gap-3">
      <div>
        <h1 class="fw-semibold fs-4 mb-0 d-flex align-items-center gap-3" style="color: var(--nx-text)">
          Usuarios
        </h1>
        <p class="small mt-1 mb-0" style="color: var(--nx-muted)">Gestión de cuentas y roles del sistema</p>
      </div>
      <button
        class="btn btn-sm fw-semibold text-white rounded-3 d-flex align-items-center gap-2"
        style="background-color: var(--nx-accent)"
        @click="abrirModal"
      >
        <font-awesome-icon icon="plus" />
        Nuevo usuario
      </button>
    </header>

    <!-- Stats pills -->
    <div class="d-flex gap-3 flex-wrap">
      <div class="stat-pill">
        <span style="color: var(--nx-text-2)">Total</span>
        <span class="fw-semibold" style="color: var(--nx-text)">{{ store.usuarios.length }}</span>
      </div>
      <div class="stat-pill">
        <span style="color: var(--nx-text-2)">Admins</span>
        <span class="fw-semibold" style="color: var(--nx-text)">{{ contarRol('admin') }}</span>
      </div>
      <div class="stat-pill">
        <span style="color: var(--nx-text-2)">Empleados</span>
        <span class="fw-semibold" style="color: var(--nx-text)">{{ contarRol('empleado') }}</span>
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
                  <div class="avatar-circle" :style="{ background: avatarColor(u.rol) }">
                    {{ iniciales(u.name ?? u.nombre ?? '?') }}
                  </div>
                  <div>
                    <p class="fw-semibold small mb-0 td-primary">{{ u.name ?? u.nombre }}</p>
                    <p class="mb-0 td-muted" style="font-size: 0.75rem">ID #{{ u.id }}</p>
                  </div>
                </div>
              </td>
              <td class="td-cell td-secondary d-none d-md-table-cell" style="font-size: 0.875rem">
                {{ u.email }}
              </td>
              <td class="td-cell">
                <span class="badge fw-semibold px-3 py-2" :style="badgeRol(u.rol)">
                  {{ nombreRol(u.rol) }}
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
            <h2 class="fw-semibold fs-5 mb-0" style="color: var(--nx-text)">Nuevo usuario</h2>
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
                  class="nx-filter flex-grow-1"
                  :aria-pressed="form.rol === r.value"
                  @click="form.rol = r.value"
                >
                  {{ r.label }}
                </button>
              </div>
            </div>

            <div class="d-flex gap-2 mt-2">
              <button type="button" class="btn flex-grow-1 fw-semibold rounded-3"
                      style="background: var(--nx-raised); color: var(--nx-text-2); border: 1px solid var(--nx-line)"
                      @click="cerrarModal">
                Cancelar
              </button>
              <button type="submit" class="btn flex-grow-1 fw-semibold rounded-3 text-white"
                      style="background: var(--nx-accent)"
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
      form: { name: '', email: '', password: '', rol: 'empleado' },
      roles: [
        { label: 'Empleado',       value: 'empleado', color: 'var(--nx-text)' },
        { label: 'Administrador',  value: 'admin',    color: 'var(--nx-text)' },
      ],
    }
  },
  methods: {
    abrirModal() {
      this.form = { name: '', email: '', password: '', rol: 'empleado' }
      this.modalAbierto = true
    },
    cerrarModal() { this.modalAbierto = false },
    async handleCrear() {
      const ok = await this.store.crearUsuario(this.form)
      if (ok) this.modalAbierto = false
    },
    contarRol(rol) {
      return this.store.usuarios.filter((u) => u.rol === rol).length
    },
    iniciales(nombre) {
      return nombre.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase()
    },
    nombreRol(rol) {
      return { admin: 'Administrador', gerente: 'Gerente', cajero: 'Cajero' }[rol] ?? 'Empleado'
    },
    avatarColor(role) {
      return role === 'admin'
        ? 'var(--nx-accent)'
        : 'var(--nx-raised)'
    },
    badgeRol(role) {
      if (role === 'admin')
        return { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' }
      return { background: 'var(--nx-raised)', color: 'var(--nx-text)', border: '1px solid var(--nx-line)' }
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
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 2rem;
  font-size: 0.85rem;
}

.avatar-circle {
  width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 600; color: var(--nx-text);
}

/* Table container */
.tabla-section {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  overflow: hidden;
}
/* Override Bootstrap white table background */
.tabla-section table {
  --bs-table-bg: transparent;
  --bs-table-color: var(--nx-text);
  --bs-table-border-color: var(--nx-line);
  --bs-table-accent-bg: transparent;
  --bs-table-bg-state: transparent;
  --bs-table-bg-type: transparent;
  --bs-table-hover-bg: transparent;
  --bs-table-hover-color: var(--nx-text);
}

/* Headers */
.th-cell {
  padding: 0.8rem 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  
 
  color: var(--nx-text-2);
  background: var(--nx-raised);
  border: none !important;
  border-bottom: 1px solid var(--nx-line) !important;
  white-space: nowrap;
}

/* Cells */
.td-cell {
  padding: 0.9rem 1rem;
  border-color: var(--nx-line) !important;
  white-space: nowrap;
}
.td-primary  { color: var(--nx-text); }
.td-secondary { color: var(--nx-text-2); }
.td-muted    { color: var(--nx-muted); }

/* Row hover — inset left accent */
.tabla-row { transition: background 0.15s; }
.tabla-row:hover {
  background: var(--nx-raised) !important;
}

/* Trash button */
.btn-trash {
  padding: 0.35rem 0.7rem;
  background: var(--nx-danger-soft);
  border: 1px solid var(--nx-danger-line);
  border-radius: 0.5rem;
  color: var(--nx-danger);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.btn-trash:hover {
  background: var(--nx-danger-soft);
  border-color: var(--nx-danger-line);
}

/* Empty state */
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding: 3.5rem 1rem; text-align: center;
}
.empty-icon-wrap {
  width: 64px; height: 64px; border-radius: 1rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  display: flex; align-items: center; justify-content: center;
  color: var(--nx-text); font-size: 1.5rem;
  margin-bottom: 1rem;
}
.empty-title {
  font-size: 0.95rem; font-weight: 600;
  color: var(--nx-text-2); margin: 0 0 0.35rem;
}
.empty-sub {
  font-size: 0.8rem; color: var(--nx-muted); margin: 0;
}

/* Modal */
.modal-backdrop {
  position: fixed; inset: 0; z-index: 1050;
  background: rgba(0, 0, 0, 0.68);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}
.modal-card {
  width: 100%; max-width: 460px;
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
  border-radius: 1rem;
  padding: 1.75rem;
}
.btn-close-dark {
  background: none; border: none; padding: 0.25rem;
  color: var(--nx-muted); font-size: 1rem; cursor: pointer;
  transition: color 0.2s;
}
.btn-close-dark:hover { color: var(--nx-text); }

.form-label-dark {
  display: block; margin-bottom: 0.4rem;
  font-size: 0.8rem; font-weight: 600; color: var(--nx-text-2);
}
.dark-input {
  display: block; width: 100%;
  padding: 0.55rem 0.85rem; font-size: 0.9rem;
  background: var(--nx-raised);
  border: 1px solid var(--nx-line);
  border-radius: 0.5rem; color: var(--nx-text);
  transition: border-color 0.2s;
}
.dark-input:focus { border-color: var(--nx-control-line); outline: 2px solid var(--nx-text); outline-offset: 1px; }
.dark-input::placeholder { color: var(--nx-muted); }

/* Skeleton */
.skeleton {
  background: linear-gradient(90deg,
    var(--nx-raised) 25%,
    #2f2f32 50%,
    var(--nx-raised) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
