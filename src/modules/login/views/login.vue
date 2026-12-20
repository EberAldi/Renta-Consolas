<template>
  <AuthShell title="Panel de empleados" subtitle="Entra con tu cuenta de trabajo">
    <form @submit.prevent="handleLogin">
      <div class="field">
        <label for="emp-email">Correo electrónico</label>
        <input id="emp-email" v-model="email" type="email" autocomplete="username" :disabled="authStore.isLoading" />
      </div>
      <div class="field">
        <label for="emp-pass">Contraseña</label>
        <input id="emp-pass" v-model="password" type="password" autocomplete="current-password" :disabled="authStore.isLoading" />
      </div>
      <button type="submit" class="nx-btn nx-btn--primary auth-submit" :disabled="authStore.isLoading || !email || !password">
        <span v-if="authStore.isLoading" class="spinner-border spinner-border-sm" aria-hidden="true" />
        {{ authStore.isLoading ? 'Ingresando' : 'Ingresar' }}
      </button>
    </form>
  </AuthShell>
</template>

<script>
import AuthShell from '@/components/AuthShell.vue'
import { useAuthStore } from '../store/authStore'
import { useRouter } from 'vue-router'

export default {
  name: 'LoginView',
  components: { AuthShell },
  setup() {
    const authStore = useAuthStore()
    const router = useRouter()
    return { authStore, router }
  },
  data() {
    return { email: '', password: '' }
  },
  methods: {
    async handleLogin() {
      await this.authStore.login(this.email, this.password, this.router)
    },
  },
}
</script>
