<template>
  <div class="callback-root d-flex flex-column align-items-center justify-content-center min-vh-100">
    <div class="bg-grid" />
    <div class="bg-glow" />

    <div class="callback-card position-relative text-center">
      <template v-if="error">
        <div class="icon-wrap icon-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 1.6rem; color: #ff6b6b" />
        </div>
        <h2 class="fw-bold mb-2" style="color: #fff">Error de autenticación</h2>
        <p style="color: rgba(255,255,255,0.5); font-size: 0.9rem">{{ error }}</p>
        <router-link to="/login" class="btn-volver mt-3 d-inline-block">
          Volver al login
        </router-link>
      </template>

      <template v-else>
        <div class="icon-wrap icon-loading mx-auto mb-3">
          <span class="spinner-border text-white" style="width: 1.8rem; height: 1.8rem" />
        </div>
        <h2 class="fw-bold mb-1" style="color: #fff">Verificando sesión…</h2>
        <p style="color: rgba(255,255,255,0.4); font-size: 0.875rem">Espera un momento</p>
      </template>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from '../../login/store/authStore'
import { useRouter } from 'vue-router'

export default {
  name: 'AuthCallback',

  setup() {
    return {
      authStore: useAuthStore(),
      router: useRouter(),
    }
  },

  data() {
    return { error: null }
  },

  mounted() {
    const token = new URLSearchParams(window.location.search).get('token')

    if (!token) {
      this.error = 'No se recibió un token válido.'
      return
    }

    this.authStore.handleAuth0Callback(token, this.router)
  },
}
</script>

<style scoped>
.callback-root {
  min-height: 100vh;
  background-color: #0d0d1a;
  position: relative;
  overflow: hidden;
}

.bg-grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(104,90,255,0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(104,90,255,0.07) 1px, transparent 1px);
  background-size: 44px 44px;
  pointer-events: none;
}

.bg-glow {
  position: absolute; top: 30%; left: 50%;
  transform: translate(-50%, -50%);
  width: 600px; height: 400px;
  background: radial-gradient(ellipse at center, rgba(104,90,255,0.12) 0%, transparent 70%);
  pointer-events: none;
}

.callback-card {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 1.25rem;
  padding: 2.5rem 2rem;
  width: 100%;
  max-width: 360px;
  animation: slide-up 0.3s ease-out;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.icon-wrap {
  width: 64px; height: 64px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.icon-loading { background: rgba(104,90,255,0.2); border: 1px solid rgba(104,90,255,0.3); }
.icon-error   { background: rgba(255,107,107,0.15); border: 1px solid rgba(255,107,107,0.3); }

.btn-volver {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  background: #685aff;
  color: #fff;
  font-weight: 600;
  border-radius: 0.5rem;
  text-decoration: none;
  font-size: 0.875rem;
  transition: opacity 0.2s;
}
.btn-volver:hover { opacity: 0.85; color: #fff; }
</style>
