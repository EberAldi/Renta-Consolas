<template>
  <div class="login-root">
    <div class="bg-grid" />
    <div class="bg-glow" />

    <main class="d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 position-relative">
      <section class="login-wrapper w-100">
        <router-link to="/" class="back-link text-decoration-none d-flex align-items-center gap-2 mb-4">
          <span>←</span>
          <span>Volver al inicio</span>
        </router-link>

        <header class="text-center mb-4">
          <div class="logo-circle mx-auto mb-3">
            <font-awesome-icon icon="gamepad" style="font-size: 1.5rem; color: #f0ffc3" />
          </div>
          <h1 class="mb-1 fw-bold" style="color: #fff; font-size: 1.5rem">
            Acceso clientes
          </h1>
          <p class="mb-0" style="color: rgba(255,255,255,0.45); font-size: 0.875rem">
            Inicia sesión para ver tus reservas
          </p>
        </header>

        <article class="login-card">
          <div class="mb-4">
            <label class="login-label">
              <font-awesome-icon icon="envelope" class="me-2" style="color: #9ccfff" />
              Correo electrónico
            </label>
            <input
              v-model="email"
              type="email"
              placeholder="tu@correo.com"
              class="login-input"
              :disabled="store.isLoading"
              @keyup.enter="handleLogin"
            />
          </div>

          <div class="mb-4">
            <label class="login-label">
              <font-awesome-icon icon="lock" class="me-2" style="color: #9ccfff" />
              Contraseña
            </label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="login-input"
              :disabled="store.isLoading"
              @keyup.enter="handleLogin"
            />
          </div>

          <div class="d-grid mb-3">
            <button
              class="btn login-btn py-2 d-flex justify-content-center align-items-center gap-2"
              :disabled="store.isLoading"
              @click="handleLogin"
            >
              <span v-if="store.isLoading" class="spinner-border spinner-border-sm" role="status" />
              <template v-else>
                <font-awesome-icon icon="sign-in-alt" />
                Ingresar
              </template>
            </button>
          </div>

          <!-- Divider -->
          <div class="d-flex align-items-center gap-3 mb-3">
            <hr class="flex-grow-1" style="border-color: rgba(255,255,255,0.1)" />
            <span style="color: rgba(255,255,255,0.3); font-size: 0.78rem; white-space: nowrap">o continúa con</span>
            <hr class="flex-grow-1" style="border-color: rgba(255,255,255,0.1)" />
          </div>

          <!-- Google / Auth0 -->
          <button
            class="btn google-btn w-100 py-2 d-flex justify-content-center align-items-center gap-2 mb-4"
            :disabled="store.isLoading"
            @click="authStore.loginConAuth0()"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.3 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.1-2.7-.4-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-7.8l-6.6 5.1C9.6 39.6 16.3 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.5l6.2 5.2C41 35.1 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continuar con Google
          </button>

          <p class="text-center mb-0" style="font-size: 0.855rem; color: rgba(255,255,255,0.4)">
            ¿No tienes cuenta?
            <router-link to="/registro" style="color: #9ccfff; text-decoration: none; font-weight: 600">
              Regístrate aquí
            </router-link>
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
import { useClienteStore } from '../store/clienteStore'
import { useAuthStore } from '../../login/store/authStore'
import { useRouter } from 'vue-router'

export default {
  name: 'LoginCliente',
  setup() {
    return {
      store: useClienteStore(),
      authStore: useAuthStore(),
      router: useRouter(),
    }
  },
  data() {
    return { email: '', password: '' }
  },
  methods: {
    async handleLogin() {
      await this.store.login(this.email, this.password, this.router)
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
    linear-gradient(rgba(156, 207, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(156, 207, 255, 0.06) 1px, transparent 1px);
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
  background: radial-gradient(ellipse at center, rgba(156, 207, 255, 0.11) 0%, transparent 70%);
  pointer-events: none;
}
.login-wrapper { max-width: 420px; margin: 0 auto; }
.back-link { color: rgba(255,255,255,0.4); font-size: 0.85rem; transition: color 0.2s; }
.back-link:hover { color: rgba(255,255,255,0.8); }
.logo-circle {
  width: 64px; height: 64px;
  background: linear-gradient(135deg, #685aff 0%, #9ccfff 100%);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 30px rgba(156, 207, 255, 0.35);
}
.login-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(156, 207, 255, 0.18);
  border-radius: 1rem;
  padding: 2rem;
  animation: slide-up 0.35s ease-out;
}
@keyframes slide-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
.login-label {
  display: block; margin-bottom: 0.45rem;
  font-size: 0.875rem; font-weight: 500;
  color: rgba(255,255,255,0.65);
}
.login-input {
  display: block; width: 100%;
  padding: 0.55rem 0.85rem; font-size: 0.9rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(156, 207, 255, 0.22);
  border-radius: 0.5rem; color: #fff; outline: none;
  transition: border-color 0.2s, background 0.2s;
}
.login-input::placeholder { color: rgba(255,255,255,0.25); }
.login-input:focus {
  border-color: #9ccfff;
  background: rgba(156, 207, 255, 0.07);
  box-shadow: 0 0 0 3px rgba(156, 207, 255, 0.12);
}
.login-input:disabled { opacity: 0.5; cursor: not-allowed; }
.login-btn {
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700; border: none;
  border-radius: 0.5rem; font-size: 0.9rem;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.login-btn:hover:not(:disabled) {
  opacity: 0.9;
  box-shadow: 0 4px 20px rgba(156,207,255,0.3);
  color: #0d0d1a;
}
.login-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.google-btn {
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.75);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 0.5rem;
  font-size: 0.875rem; font-weight: 500;
  transition: background 0.2s, border-color 0.2s;
}
.google-btn:hover:not(:disabled) {
  background: rgba(255,255,255,0.1);
  border-color: rgba(255,255,255,0.25);
  color: #fff;
}
.google-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
