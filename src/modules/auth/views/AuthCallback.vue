<template>
  <div class="callback-root d-flex flex-column align-items-center justify-content-center min-vh-100">

    <div class="callback-card position-relative text-center">
      <template v-if="error">
        <div class="icon-wrap icon-error mx-auto mb-3">
          <font-awesome-icon icon="times" style="font-size: 1.6rem; color: var(--nx-danger)" />
        </div>
        <h2 class="fw-semibold mb-2" style="color: var(--nx-text)">Error de autenticación</h2>
        <p style="color: var(--nx-text-2); font-size: 0.9rem">{{ error }}</p>
        <router-link to="/login" class="btn-volver mt-3 d-inline-block">
          Volver al login
        </router-link>
      </template>

      <template v-else>
        <div class="icon-wrap icon-loading mx-auto mb-3">
          <span class="spinner-border text-white" style="width: 1.8rem; height: 1.8rem" />
        </div>
        <h2 class="fw-semibold mb-1" style="color: var(--nx-text)">Verificando sesión…</h2>
        <p style="color: var(--nx-muted); font-size: 0.875rem">Espera un momento</p>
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
  background-color: var(--nx-bg);
  position: relative;
  overflow: hidden;
}

.callback-card {
  background: var(--nx-card);
  border: 1px solid var(--nx-line);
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
.icon-loading { background: var(--nx-raised); border: 1px solid var(--nx-line); }
.icon-error   { background: var(--nx-danger-soft); border: 1px solid var(--nx-danger-line); }

.btn-volver {
  display: inline-block;
  padding: 0.5rem 1.5rem;
  background: var(--nx-accent);
  color: var(--nx-text);
  font-weight: 600;
  border-radius: 0.5rem;
  text-decoration: none;
  font-size: 0.875rem;
  transition: opacity 0.2s;
}
.btn-volver:hover { opacity: 0.85; color: var(--nx-text); }
</style>
