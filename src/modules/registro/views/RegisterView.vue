<template>
  <div class="register-root">
    <div class="bg-grid" />
    <div class="bg-glow" />

    <main class="d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 position-relative">
      <section class="register-wrapper w-100">
        <!-- Back -->
        <router-link to="/" class="back-link text-decoration-none d-flex align-items-center gap-2 mb-4">
          <span>←</span>
          <span>Volver al inicio</span>
        </router-link>

        <!-- Header -->
        <header class="text-center mb-4">
          <div class="logo-circle mx-auto mb-3">
            <font-awesome-icon icon="user-plus" style="font-size: 1.4rem; color: #f0ffc3" />
          </div>
          <h1 class="mb-1 fw-bold" style="color: #fff; font-size: 1.5rem; letter-spacing: 0.02em">
            Crear cuenta
          </h1>
          <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.875rem">
            Regístrate para reservar tu sesión de juego
          </p>
        </header>

        <!-- Form card -->
        <article class="register-card">
          <div class="mb-3">
            <label class="register-label">
              <font-awesome-icon icon="user" class="me-2" style="color: #9ccfff" />
              Nombre completo
            </label>
            <input
              v-model="form.nombre"
              type="text"
              placeholder="Tu nombre"
              class="register-input"
              :disabled="isLoading"
              @keyup.enter="handleRegister"
            />
          </div>

          <div class="mb-3">
            <label class="register-label">
              <font-awesome-icon icon="envelope" class="me-2" style="color: #9ccfff" />
              Correo electrónico
            </label>
            <input
              v-model="form.email"
              type="email"
              placeholder="tu@correo.com"
              class="register-input"
              :disabled="isLoading"
              @keyup.enter="handleRegister"
            />
          </div>

          <div class="mb-3">
            <label class="register-label">
              <font-awesome-icon icon="lock" class="me-2" style="color: #9ccfff" />
              Contraseña
            </label>
            <input
              v-model="form.password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              class="register-input"
              :disabled="isLoading"
              @keyup.enter="handleRegister"
            />
          </div>

          <div class="mb-4">
            <label class="register-label">
              <font-awesome-icon icon="lock" class="me-2" style="color: #9ccfff" />
              Confirmar contraseña
            </label>
            <input
              v-model="form.confirmPassword"
              type="password"
              placeholder="Repite tu contraseña"
              class="register-input"
              :class="{ 'input-error': passwordMismatch }"
              :disabled="isLoading"
              @keyup.enter="handleRegister"
            />
            <p v-if="passwordMismatch" class="error-hint mt-1 mb-0">Las contraseñas no coinciden</p>
          </div>

          <div class="d-grid">
            <button
              class="btn register-btn py-2 d-flex justify-content-center align-items-center gap-2"
              :disabled="isLoading || !formValid"
              @click="handleRegister"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm" role="status" />
              <template v-else>
                <font-awesome-icon icon="user-plus" />
                Crear cuenta
              </template>
            </button>
          </div>

          <p class="text-center mt-3 mb-0" style="font-size: 0.8rem; color: rgba(255,255,255,0.35)">
            ¿Ya tienes cuenta?
            <router-link to="/login-cliente" style="color: #9ccfff; text-decoration: none">Iniciar sesión</router-link>
          </p>
        </article>

        <footer class="text-center mt-4" style="color: rgba(255,255,255,0.25); font-size: 0.78rem">
          © 2026 NXSUS Gaming
        </footer>
      </section>
    </main>
  </div>
</template>

<script>
import { useClienteStore } from '@/modules/cliente/store/clienteStore'
import { useRouter } from 'vue-router'

export default {
  name: 'RegisterView',

  setup() {
    const authStore = useClienteStore()
    const router = useRouter()
    return { authStore, router }
  },

  data() {
    return {
      isLoading: false,
      form: {
        nombre: '',
        email: '',
        password: '',
        confirmPassword: '',
      },
    }
  },

  computed: {
    passwordMismatch() {
      return this.form.confirmPassword.length > 0 && this.form.password !== this.form.confirmPassword
    },
    formValid() {
      return (
        this.form.nombre.trim().length > 0 &&
        this.form.email.trim().length > 0 &&
        this.form.password.length >= 6 &&
        this.form.password === this.form.confirmPassword
      )
    },
  },

  methods: {
    async handleRegister() {
      if (!this.formValid) return
      this.isLoading = true
      await this.authStore.register(
        { nombre: this.form.nombre, email: this.form.email, password: this.form.password },
        this.router,
      )
      this.isLoading = false
    },
  },
}
</script>

<style scoped>
.register-root {
  min-height: 100vh;
  background-color: #0d0d1a;
  position: relative;
  overflow: hidden;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(104, 90, 255, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(104, 90, 255, 0.07) 1px, transparent 1px);
  background-size: 44px 44px;
  pointer-events: none;
}

.bg-glow {
  position: absolute;
  top: 30%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600px;
  height: 400px;
  background: radial-gradient(ellipse at center, rgba(156,207,255,0.1) 0%, transparent 70%);
  pointer-events: none;
}

.register-wrapper {
  max-width: 420px;
  margin: 0 auto;
}

.back-link {
  color: rgba(255,255,255,0.4);
  font-size: 0.85rem;
  transition: color 0.2s;
}
.back-link:hover { color: rgba(255,255,255,0.8); }

.logo-circle {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #685aff 0%, #9ccfff 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 30px rgba(156,207,255,0.35);
}

.register-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(156,207,255,0.18);
  border-radius: 1rem;
  padding: 2rem;
  animation: slide-up 0.35s ease-out;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.register-label {
  display: block;
  margin-bottom: 0.45rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(255,255,255,0.65);
}

.register-input {
  display: block;
  width: 100%;
  padding: 0.55rem 0.85rem;
  font-size: 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(156,207,255,0.2);
  border-radius: 0.5rem;
  color: #fff;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.register-input::placeholder { color: rgba(255,255,255,0.25); }
.register-input:focus {
  border-color: #9ccfff;
  background: rgba(156,207,255,0.07);
  box-shadow: 0 0 0 3px rgba(156,207,255,0.12);
}
.register-input:disabled { opacity: 0.5; cursor: not-allowed; }
.register-input.input-error { border-color: #ff6b6b; }
.register-input.input-error:focus { box-shadow: 0 0 0 3px rgba(255,107,107,0.15); }

.error-hint {
  font-size: 0.78rem;
  color: #ff6b6b;
}

.register-btn {
  background: linear-gradient(135deg, #685aff 0%, #9ccfff 100%);
  color: #0d0d1a;
  font-weight: 700;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.register-btn:hover:not(:disabled) {
  opacity: 0.9;
  box-shadow: 0 4px 20px rgba(104,90,255,0.35);
  color: #0d0d1a;
}
.register-btn:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
