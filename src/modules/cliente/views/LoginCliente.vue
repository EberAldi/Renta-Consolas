<template>
  <AuthShell title="Acceso clientes" subtitle="Inicia sesión para ver tus reservas y tus puntos" shelf>
    <form @submit.prevent="handleLogin">
      <div class="field">
        <label for="cli-email">Correo electrónico</label>
        <input id="cli-email" v-model="email" type="email" autocomplete="username" :disabled="store.isLoading" />
      </div>
      <div class="field">
        <label for="cli-pass">Contraseña</label>
        <input id="cli-pass" v-model="password" type="password" autocomplete="current-password" :disabled="store.isLoading" />
      </div>
      <button type="submit" class="nx-btn nx-btn--primary auth-submit" :disabled="store.isLoading">
        <span v-if="store.isLoading" class="spinner-border spinner-border-sm" aria-hidden="true" />
        {{ store.isLoading ? 'Ingresando' : 'Ingresar' }}
      </button>
    </form>

    <button type="button" class="nx-btn nx-btn--secondary google-btn" :disabled="store.isLoading" @click="authStore.loginConAuth0()">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.3 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.1-2.7-.4-4z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.6-3.3-11.3-7.8l-6.6 5.1C9.6 39.6 16.3 44 24 44z"/>
        <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.5l6.2 5.2C41 35.1 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
      </svg>
      Continuar con Google
    </button>

    <p class="auth-alt">¿No tienes cuenta? <router-link to="/registro">Crear cuenta</router-link></p>
  </AuthShell>
</template>

<script>
import AuthShell from '@/components/AuthShell.vue'
import { useClienteStore } from '../store/clienteStore'
import { useAuthStore } from '../../login/store/authStore'
import { useRouter } from 'vue-router'

export default {
  name: 'LoginCliente',
  components: { AuthShell },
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
.google-btn { width: 100%; margin-top: 12px; }
</style>
