<template>
  <div class="nx auth" :class="{ 'auth--split': shelf }">
    <main class="auth-main">
      <header class="auth-top">
        <router-link to="/" class="nx-wordmark">NXSUS</router-link>
        <router-link to="/" class="auth-back">Volver al inicio</router-link>
      </header>

      <section class="auth-body">
        <h1 class="auth-title">{{ title }}</h1>
        <p class="auth-sub">{{ subtitle }}</p>
        <p v-if="$route.query.expirada" class="auth-aviso" role="status">Tu sesión terminó. Vuelve a entrar para continuar.</p>
        <slot />
      </section>
    </main>

    <aside v-if="shelf" class="auth-side">
      <GameShelf :slip-at="3" />
      <GameShelf :slip-at="-1" :start="10" />
    </aside>
  </div>
</template>

<script>
import GameShelf from './GameShelf.vue'

export default {
  name: 'AuthShell',
  components: { GameShelf },
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    shelf: { type: Boolean, default: false },
  },
}
</script>

<style scoped>
.auth-main { display: flex; flex-direction: column; min-height: 100vh; padding: 24px 32px 48px; }
.auth-top { display: flex; align-items: center; justify-content: space-between; min-height: 40px; }
.auth-back { padding: 8px 0; color: var(--nx-text-2); text-decoration: none; font-size: 0.9375rem; }
.auth-back:hover { color: var(--nx-text); text-decoration: underline; }
.auth-body { width: 100%; max-width: 400px; margin: auto; padding: 32px 0; }
.auth-title { margin: 0 0 8px; font-size: 2.25rem; font-weight: 600; font-stretch: 80%; line-height: 1.1; }
.auth-sub { margin: 0 0 32px; color: var(--nx-text-2); }
.auth-aviso { margin: 0 0 24px; padding: 12px 16px; border: 1px solid var(--nx-line); border-radius: var(--nx-radius); background: var(--nx-card); }
.auth-side {
  display: none;
  background: var(--nx-deep);
  border-left: 1px solid var(--nx-line);
}

/* El contenido del formulario llega por slot desde cada vista */
.auth-body :deep(.field) { margin-bottom: 20px; }
.auth-body :deep(.field label) { display: block; margin-bottom: 8px; font-size: 0.9375rem; font-weight: 500; }
.auth-body :deep(.field input) {
  display: block;
  width: 100%;
  height: 48px;
  padding: 0 12px;
  border: 1px solid var(--nx-control-line);
  border-radius: var(--nx-radius);
  background: var(--nx-deep);
  color: var(--nx-text);
  font: 400 1rem var(--nx-font);
}
.auth-body :deep(.field input:focus-visible) { outline: 2px solid var(--nx-text); outline-offset: 1px; }
.auth-body :deep(.field input:disabled) { color: var(--nx-muted); cursor: not-allowed; }
.auth-body :deep(.field input[aria-invalid='true']) { border-color: var(--nx-danger); }
.auth-body :deep(.field-hint) { margin: 8px 0 0; font-size: 0.875rem; color: var(--nx-text-2); }
.auth-body :deep(.field-error) { margin: 8px 0 0; font-size: 0.875rem; color: var(--nx-danger); }
.auth-body :deep(.auth-submit) { width: 100%; margin-top: 4px; }
.auth-body :deep(.auth-alt) { margin: 24px 0 0; color: var(--nx-text-2); font-size: 0.9375rem; }
.auth-body :deep(.auth-alt a) { color: var(--nx-text); font-weight: 500; }

@media (min-width: 992px) {
  .auth--split { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .auth--split .auth-side { display: flex; flex-direction: column; justify-content: center; gap: 32px; }
}
@media (max-width: 575px) {
  .auth-main { padding: 16px 20px 32px; }
}
</style>
