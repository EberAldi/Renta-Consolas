<template>
  <div class="login-root">
    <div class="bg-grid" />
    <div class="bg-glow" />

    <main class="d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 position-relative">
      <section class="login-wrapper w-100">
        <!-- Back -->
        <router-link to="/" class="back-link text-decoration-none d-flex align-items-center gap-2 mb-4">
          <span>←</span>
          <span>Volver al inicio</span>
        </router-link>

        <!-- Header -->
        <header class="text-center mb-4">
          <div class="logo-circle mx-auto mb-3">
            <font-awesome-icon icon="gamepad" style="font-size: 1.5rem; color: #f0ffc3" />
          </div>
          <h1 class="mb-1 fw-bold" style="color: #fff; font-size: 1.5rem; letter-spacing: 0.02em">
            Panel de empleados
          </h1>
          <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.875rem">
            Ingresa tus credenciales para continuar
          </p>
        </header>

        <!-- Form card -->
        <article class="login-card">
          <div class="mb-4">
            <label class="login-label">
              <font-awesome-icon icon="envelope" class="me-2" style="color: #685aff" />
              Correo electrónico
            </label>
            <input
              v-model="email"
              type="email"
              placeholder="usuario@nxsus.com"
              class="login-input"
              :disabled="authStore.isLoading"
              @keyup.enter="handleLogin"
            />
          </div>

          <div class="mb-4">
            <label class="login-label">
              <font-awesome-icon icon="lock" class="me-2" style="color: #685aff" />
              Contraseña
            </label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="login-input"
              :disabled="authStore.isLoading"
              @keyup.enter="handleLogin"
            />
          </div>

          <div class="d-grid mb-3">
            <button
              class="btn login-btn py-2 d-flex justify-content-center align-items-center gap-2"
              :disabled="authStore.isLoading"
              @click="handleLogin"
            >
              <span v-if="authStore.isLoading" class="spinner-border spinner-border-sm" role="status" />
              <template v-else>
                <font-awesome-icon icon="sign-in-alt" />
                Ingresar
              </template>
            </button>
          </div>

        </article>

        <footer class="text-center mt-4" style="color: rgba(255,255,255,0.25); font-size: 0.78rem">
          © 2026 NXSUS Gaming
        </footer>
      </section>
    </main>
  </div>
</template>

<script>
import { useAuthStore } from '../store/authStore'
import { useRouter } from 'vue-router'

export default {
  name: 'LoginView',

  setup() {
    const authStore = useAuthStore()
    const router = useRouter()
    return { authStore, router }
  },

  data() {
    return {
      email: '',
      password: '',
    }
  },

  methods: {
    async handleLogin() {
      await this.authStore.login(this.email, this.password, this.router)
    },
    async handleGoogleLogin() {
      await this.authStore.loginWithGoogle(this.router)
    },
  },
}
</script>

<style scoped>
.login-root {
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
  background: radial-gradient(ellipse at center, rgba(104,90,255,0.12) 0%, transparent 70%);
  pointer-events: none;
}

.login-wrapper {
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
  box-shadow: 0 0 30px rgba(104,90,255,0.4);
}

.login-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 1rem;
  padding: 2rem;
  animation: slide-up 0.35s ease-out;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.login-label {
  display: block;
  margin-bottom: 0.45rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: rgba(255,255,255,0.65);
}

.login-input {
  display: block;
  width: 100%;
  padding: 0.55rem 0.85rem;
  font-size: 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(104,90,255,0.25);
  border-radius: 0.5rem;
  color: #fff;
  outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.login-input::placeholder { color: rgba(255,255,255,0.25); }
.login-input:focus {
  border-color: #685aff;
  background: rgba(104,90,255,0.08);
  box-shadow: 0 0 0 3px rgba(104,90,255,0.15);
}
.login-input:disabled { opacity: 0.5; cursor: not-allowed; }

.login-btn {
  background: #685aff;
  color: #fff;
  font-weight: 600;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  box-shadow: 0 4px 18px rgba(104,90,255,0.35);
  color: #fff;
}
.login-btn:disabled { opacity: 0.55; cursor: not-allowed; }

.google-btn {
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.75);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background 0.2s, border-color 0.2s;
}
.google-btn:hover:not(:disabled) {
  background: rgba(255,255,255,0.1);
  border-color: rgba(255,255,255,0.25);
  color: #fff;
}
.google-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.divider-line { border-color: rgba(255,255,255,0.1); }
</style>
