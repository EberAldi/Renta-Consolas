<template>
  <AuthShell title="Crear cuenta" subtitle="Con tu cuenta reservas consola y juntas puntos" shelf>
    <form @submit.prevent="handleRegister">
      <div class="field">
        <label for="reg-nombre">Nombre completo</label>
        <input id="reg-nombre" v-model="form.nombre" type="text" autocomplete="name" :disabled="isLoading" />
      </div>
      <div class="field">
        <label for="reg-email">Correo electrónico</label>
        <input id="reg-email" v-model="form.email" type="email" autocomplete="email" :disabled="isLoading" />
      </div>
      <div class="field">
        <label for="reg-pass">Contraseña</label>
        <input id="reg-pass" v-model="form.password" type="password" autocomplete="new-password" :disabled="isLoading" aria-describedby="reg-pass-hint" />
        <p id="reg-pass-hint" class="field-hint">Mínimo 6 caracteres</p>
      </div>
      <div class="field">
        <label for="reg-pass2">Confirmar contraseña</label>
        <input id="reg-pass2" v-model="form.confirmPassword" type="password" autocomplete="new-password" :disabled="isLoading" :aria-invalid="passwordMismatch" aria-describedby="reg-pass2-error" />
        <p v-if="passwordMismatch" id="reg-pass2-error" class="field-error" role="alert">Las contraseñas no coinciden</p>
      </div>
      <button type="submit" class="nx-btn nx-btn--primary auth-submit" :disabled="isLoading || !formValid">
        <span v-if="isLoading" class="spinner-border spinner-border-sm" aria-hidden="true" />
        {{ isLoading ? 'Creando cuenta' : 'Crear cuenta' }}
      </button>
    </form>

    <p class="auth-alt">¿Ya tienes cuenta? <router-link to="/login-cliente">Iniciar sesión</router-link></p>
  </AuthShell>
</template>

<script>
import AuthShell from '@/components/AuthShell.vue'
import { useClienteStore } from '@/modules/cliente/store/clienteStore'
import { useRouter } from 'vue-router'

export default {
  name: 'RegisterView',
  components: { AuthShell },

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
