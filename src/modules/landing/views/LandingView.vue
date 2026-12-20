<template>
  <div class="nx landing">
    <header class="nav">
      <div class="wrap nav-inner">
        <a href="#inicio" class="nx-wordmark">NXSUS</a>

        <nav class="nav-links" aria-label="Secciones">
          <a v-for="link in navLinks" :key="link.id" :href="`#${link.id}`">{{ link.label }}</a>
        </nav>

        <div class="nav-actions">
          <router-link to="/login" class="nav-staff">Empleado</router-link>
          <router-link to="/login-cliente" class="nx-btn nx-btn--secondary nx-btn--sm">Iniciar sesión</router-link>
        </div>

        <button
          type="button"
          class="nav-toggle"
          :aria-expanded="mobileOpen"
          aria-controls="menu-movil"
          @click="mobileOpen = !mobileOpen"
        >
          {{ mobileOpen ? 'Cerrar' : 'Menú' }}
        </button>
      </div>

      <nav v-if="mobileOpen" id="menu-movil" class="wrap mobile-menu" aria-label="Menú">
        <a v-for="link in navLinks" :key="link.id" :href="`#${link.id}`" @click="mobileOpen = false">{{ link.label }}</a>
        <router-link to="/login-cliente">Iniciar sesión</router-link>
        <router-link to="/login">Empleado</router-link>
      </nav>
    </header>

    <main>
      <section id="inicio" class="hero">
        <div class="wrap hero-text">
          <h1>Aparta tu consola y llega directo a jugar</h1>
          <div class="hero-side">
            <p>Renta PlayStation, Xbox, Switch o PC por hora en nuestro local del centro de Oaxaca</p>
            <div class="hero-actions">
              <router-link to="/registro" class="nx-btn nx-btn--primary">Crear cuenta</router-link>
              <router-link to="/login-cliente" class="nx-btn nx-btn--secondary">Iniciar sesión</router-link>
            </div>
          </div>
        </div>

        <div class="wrap">
          <GameShelf />
          <ul class="shelf-labels">
            <li>Desde <b>$30</b> la hora</li>
            <li>Sesiones de <b>1 a 4 horas</b></li>
            <li><b>10 puntos</b> por hora jugada</li>
            <li>Hoy abrimos de <b>{{ horarioHoy }}</b></li>
          </ul>
        </div>
      </section>

      <section id="servicios" class="wrap section split">
        <h2>Qué puedes hacer en NXSUS</h2>
        <dl class="rows">
          <div v-for="s in services" :key="s.title">
            <dt>{{ s.title }}</dt>
            <dd>{{ s.desc }}</dd>
          </div>
        </dl>
      </section>

      <section id="consolas" class="band">
        <div class="wrap section consoles">
          <div>
            <h2>Consolas para rentar</h2>
            <ul class="console-list">
              <li v-for="c in consoles" :key="c.name">
                <font-awesome-icon :icon="c.icon" class="console-icon" aria-hidden="true" />
                {{ c.name }}
              </li>
            </ul>
          </div>

          <figure class="ticket-wrap">
            <div class="ticket">
              <p class="ticket-brand">NXSUS</p>
              <p class="ticket-address">Av. Universidad #123, Oaxaca</p>
              <dl>
                <div><dt>Consola</dt><dd>PlayStation 5</dd></div>
                <div><dt>Inicio</dt><dd>16:00</dd></div>
                <div><dt>Duración</dt><dd>2 h</dd></div>
                <div><dt>Total</dt><dd>$60</dd></div>
                <div><dt>Puntos</dt><dd>+20</dd></div>
              </dl>
              <p class="ticket-label">Tiempo restante</p>
              <p class="ticket-time">01:24</p>
            </div>
            <figcaption>Ejemplo de una sesión de dos horas</figcaption>
          </figure>
        </div>
      </section>

      <section id="promociones" class="wrap section">
        <h2>Promociones</h2>
        <div class="promos">
          <article class="promo-main">
            <p>{{ promos[0].who }}</p>
            <h3>{{ promos[0].title }}</h3>
            <p>{{ promos[0].desc }}</p>
            <router-link to="/registro" class="nx-btn promo-cta">Crear cuenta</router-link>
          </article>
          <div class="promo-list">
            <article v-for="p in promos.slice(1)" :key="p.title">
              <h3>{{ p.title }}</h3>
              <p>{{ p.desc }}</p>
            </article>
          </div>
        </div>
      </section>

      <section id="ventajas" class="wrap section section--ruled">
        <h2>Por qué rentar aquí</h2>
        <dl class="reasons">
          <div v-for="v in ventajas" :key="v.title">
            <dt>{{ v.title }}</dt>
            <dd>{{ v.desc }}</dd>
          </div>
        </dl>
      </section>

      <section id="nosotros" class="band">
        <div class="wrap section about">
          <h2>Nosotros</h2>
          <p class="about-lead">Rentamos consolas y videojuegos para que puedas jugar sin tener que comprarlos</p>
          <div class="about-cols">
            <div>
              <h3>Misión</h3>
              <p>Dar acceso a los videojuegos con un servicio de renta confiable y a un precio que cualquiera pueda pagar.</p>
            </div>
            <div>
              <h3>Visión</h3>
              <p>Ser el lugar de referencia en México para rentar consolas y videojuegos.</p>
            </div>
            <div>
              <h3>Valores</h3>
              <p>Confianza, innovación, accesibilidad y calidad.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="ubicacion" class="wrap section location">
        <div>
          <h2>Dónde estamos</h2>
          <dl class="contact">
            <div><dt>Dirección</dt><dd>Av. Universidad #123<br />Col. Centro, Oaxaca, México</dd></div>
            <div><dt>Teléfono</dt><dd><a href="tel:+529511234567">951 123 4567</a></dd></div>
            <div><dt>Correo</dt><dd><a href="mailto:hola@nxsus.com">hola@nxsus.com</a></dd></div>
            <div><dt>Lunes a viernes</dt><dd>10:00 a 22:00</dd></div>
            <div><dt>Sábado y domingo</dt><dd>9:00 a 23:00</dd></div>
          </dl>
        </div>
        <iframe
          class="map"
          src="https://www.openstreetmap.org/export/embed.html?bbox=-96.7453%2C17.0619%2C-96.7153%2C17.0819&layer=mapnik&marker=17.0719%2C-96.7303"
          loading="lazy"
          title="Mapa con la ubicación de NXSUS"
        />
      </section>

      <section id="faq" class="wrap section section--ruled split">
        <h2>Preguntas frecuentes</h2>
        <div class="faq">
          <details v-for="f in faqs" :key="f.q">
            <summary>{{ f.q }}</summary>
            <p>{{ f.a }}</p>
          </details>
        </div>
      </section>
    </main>

    <footer class="footer">
      <div class="wrap footer-inner">
        <div>
          <p class="nx-wordmark">NXSUS</p>
          <p class="footer-note">© {{ new Date().getFullYear() }} NXSUS Gaming, Oaxaca</p>
        </div>
        <nav class="footer-links" aria-label="Pie de página">
          <a v-for="link in navLinks" :key="link.id" :href="`#${link.id}`">{{ link.label }}</a>
        </nav>
        <nav class="footer-links" aria-label="Cuentas">
          <router-link to="/login-cliente">Acceso clientes</router-link>
          <router-link to="/login">Acceso empleados</router-link>
          <router-link to="/registro">Crear cuenta</router-link>
        </nav>
      </div>
    </footer>
  </div>
</template>

<script>
import GameShelf from '@/components/GameShelf.vue'

export default {
  name: 'LandingView',
  components: { GameShelf },

  data() {
    return {
      mobileOpen: false,

      navLinks: [
        { id: 'servicios', label: 'Servicios' },
        { id: 'consolas', label: 'Consolas' },
        { id: 'promociones', label: 'Promociones' },
        { id: 'nosotros', label: 'Nosotros' },
        { id: 'ubicacion', label: 'Ubicación' },
        { id: 'faq', label: 'Preguntas' },
      ],

      services: [
        { title: 'Reservar con anticipación', desc: 'Eliges consola, día, hora y cuánto tiempo vas a jugar.' },
        { title: 'Jugar en físico o digital', desc: 'Hay juegos en disco y otros ya instalados en la consola.' },
        { title: 'Juntar puntos', desc: 'Cada hora suma 10 puntos que cambias por descuentos o productos.' },
        { title: 'Revisar tu historial', desc: 'Tus reservas pasadas y las que vienen están en tu cuenta.' },
        { title: 'Tener membresía', desc: 'Los miembros pagan menos por renta y apartan antes los juegos nuevos.' },
        { title: 'Pedir ayuda', desc: 'Si algo falla durante tu sesión, lo resolvemos en el local.' },
      ],

      consoles: [
        { name: 'PlayStation 5', icon: ['fab', 'playstation'] },
        { name: 'Xbox Series X', icon: ['fab', 'xbox'] },
        { name: 'Nintendo Switch', icon: 'gamepad' },
        { name: 'PC', icon: 'desktop' },
        { name: 'PlayStation 4', icon: ['fab', 'playstation'] },
        { name: 'Xbox One', icon: ['fab', 'xbox'] },
      ],

      promos: [
        { who: 'Para cuentas nuevas', title: 'Tu primera renta es gratis', desc: 'Crea tu cuenta y tu primer videojuego va por nuestra cuenta.' },
        { title: '2×1 en fin de semana', desc: 'Sábado y domingo rentas dos videojuegos y pagas uno.' },
        { title: '20% menos con membresía', desc: 'El descuento aplica en todas tus rentas del mes.' },
        { title: '100 puntos valen $10', desc: 'Los juntas en diez horas de juego y los usas en tu siguiente renta.' },
      ],

      ventajas: [
        { title: 'Seis plataformas', desc: 'PS5, PS4, Xbox Series X, Xbox One, Switch y PC en el mismo lugar.' },
        { title: 'Pagas por hora', desc: 'Desde $30 MXN, sin comprar la consola ni el juego.' },
        { title: 'Reservas desde el celular', desc: 'No tienes que llamar ni hacer fila para apartar.' },
        { title: 'Discos y cuentas revisados', desc: 'Los probamos antes de entregártelos.' },
      ],

      faqs: [
        { q: '¿Cuánto dura una renta?', a: 'De 1 a 4 horas por reserva. Eliges la duración al apartar.' },
        { q: '¿Puedo apartar un juego?', a: 'Sí, hasta con 7 días de anticipación desde tu cuenta de cliente. Si está disponible, queda apartado para ti.' },
        { q: '¿Qué pasa si entrego tarde?', a: 'Se cobran $10 MXN por cada hora adicional. Te avisamos 30 minutos antes para que extiendas o devuelvas a tiempo.' },
        { q: '¿Cómo funcionan las membresías?', a: 'Hay plan mensual y anual. Incluyen 20% de descuento y acceso anticipado a juegos nuevos.' },
        { q: '¿Puedo rentar en varias consolas?', a: 'Sí. Eliges la plataforma al momento de reservar: PS5, PS4, Xbox Series X, Xbox One, Nintendo Switch o PC.' },
        { q: '¿Cómo acumulo puntos?', a: 'Ganas 10 puntos por cada hora de renta. 100 puntos equivalen a $10 MXN de descuento y no expiran.' },
      ],
    }
  },

  computed: {
    horarioHoy() {
      const dia = new Date().getDay()
      return dia === 0 || dia === 6 ? '9:00 a 23:00' : '10:00 a 22:00'
    },
  },
}
</script>

<style scoped>
.landing h1, .landing h2, .landing h3, .landing p, .landing dl, .landing dd, .landing ul, .landing figure { margin: 0; }
.landing ul { padding-left: 0; list-style: none; }
.landing dt { font-weight: 500; }

.wrap { width: 100%; max-width: 1280px; margin-inline: auto; padding-inline: 32px; }
.section { padding-block: 96px; }
.section--ruled { position: relative; }
.section--ruled::before { content: ''; position: absolute; top: 0; left: 32px; right: 32px; height: 1px; background: var(--nx-line); }
.band { background: var(--nx-deep); }
.landing section { scroll-margin-top: 64px; }
.landing h2 { font-size: clamp(2rem, 4vw, 2.75rem); font-weight: 600; font-stretch: 78%; line-height: 1.08; text-wrap: balance; }
.split { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 32px 64px; }

/* Navegación */
.nav { position: sticky; top: 0; z-index: 10; background: var(--nx-bg); border-bottom: 1px solid var(--nx-line); }
.nav-inner { display: flex; align-items: center; gap: 32px; height: 64px; }
.nav-links { display: flex; gap: 24px; margin-right: auto; }
.nav a:not(.nx-btn, .nx-wordmark) { padding-block: 8px; color: var(--nx-text-2); text-decoration: none; font-size: 0.9375rem; }
.nav a:not(.nx-btn, .nx-wordmark):hover { color: var(--nx-text); }
.nav-actions { display: flex; align-items: center; gap: 24px; }
.nav-toggle { display: none; min-height: 44px; margin-left: auto; padding: 0 12px; border: 0; background: none; color: var(--nx-text); font: 500 1rem var(--nx-font); }
.mobile-menu { display: none; }

/* Hero */
.hero { padding-top: 64px; }
.hero-text { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); align-items: end; gap: 32px 64px; margin-bottom: 48px; }
.hero h1 { max-width: 13ch; font-size: clamp(2.75rem, 7vw, 5.5rem); font-weight: 600; font-stretch: 72%; line-height: 0.98; letter-spacing: -0.01em; text-wrap: balance; }
.hero-side p { margin-bottom: 24px; font-size: 1.125rem; color: var(--nx-text-2); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.shelf-labels { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px 32px; padding-top: 20px; color: var(--nx-text-2); }
.shelf-labels b { font-weight: 500; color: var(--nx-text); font-variant-numeric: tabular-nums; }

/* Servicios */
.rows > div { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 4px 32px; padding-block: 20px; border-top: 1px solid var(--nx-line); }
.rows > div:first-child { border-top: 0; padding-top: 8px; }
.rows dt { font-size: 1.125rem; }
.rows dd, .reasons dd { color: var(--nx-text-2); }

/* Consolas */
.consoles { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); align-items: center; gap: 48px 96px; }
.console-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 32px; margin-top: 32px !important; }
.console-list li { display: flex; align-items: center; gap: 16px; min-height: 72px; border-top: 1px solid var(--nx-line); font-size: 1.25rem; font-weight: 500; }
.console-icon { width: 24px; height: 24px; color: var(--nx-text-2); }

.ticket-wrap { justify-self: center; width: 100%; max-width: 304px; }
.ticket {
  padding: 32px 24px 40px;
  background: var(--nx-paper);
  color: var(--nx-paper-ink);
  transform: rotate(-2deg);
  /* Borde dentado de papel cortado */
  --teeth: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 12px 100%;
  mask: var(--teeth);
}
.ticket-brand { font-size: 1.5rem; font-weight: 600; font-stretch: 115%; line-height: 1; text-align: center; }
.ticket-address { padding: 8px 0 16px; font-size: 0.8125rem; color: var(--nx-paper-ink-2); text-align: center; }
.ticket dl { padding-block: 12px; border-block: 1px dashed #8b8b8f; }
.ticket dl > div { display: flex; justify-content: space-between; padding-block: 4px; font-variant-numeric: tabular-nums; }
.ticket dl dt { font-weight: 400; color: var(--nx-paper-ink-2); }
.ticket dl dd { font-weight: 500; }
.ticket-label { padding-top: 16px; color: var(--nx-paper-ink-2); text-align: center; }
.ticket-time { font-size: 5rem; font-weight: 600; font-stretch: 72%; line-height: 1; text-align: center; font-variant-numeric: tabular-nums; }
.ticket-wrap figcaption { margin-top: 24px; font-size: 0.875rem; color: var(--nx-muted); text-align: center; }

/* Promociones */
.promos { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px 64px; margin-top: 40px; }
.promo-main { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; padding: 32px; border-radius: 12px; background: var(--nx-accent); color: #fff; }
.promo-main h3 { max-width: 10ch; margin-top: auto; padding-top: 48px; font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 600; font-stretch: 72%; line-height: 1; }
.promo-cta { margin-top: 12px; background: var(--nx-paper); color: var(--nx-paper-ink); }
.promo-cta:hover { background: #fff; }
.promo-list article { padding-block: 28px; border-top: 1px solid var(--nx-line); }
.promo-list article:first-child { border-top: 0; padding-top: 8px; }
.promo-list h3 { margin-bottom: 8px; font-size: 1.75rem; font-weight: 600; font-stretch: 78%; line-height: 1.1; }
.promo-list p { color: var(--nx-text-2); }

/* Ventajas */
.reasons { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; margin-top: 40px !important; }
.reasons dt { margin-bottom: 8px; font-size: 1.125rem; }

/* Nosotros */
.about-lead { max-width: 24ch; margin-top: 24px !important; font-size: clamp(1.5rem, 3vw, 2.25rem); line-height: 1.2; }
.about-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; margin-top: 48px; }
.about-cols h3 { margin-bottom: 8px; font-size: 1.125rem; font-weight: 500; }
.about-cols p { max-width: 36ch; color: var(--nx-text-2); }

/* Ubicación */
.location { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 48px 64px; }
.contact { margin-top: 32px !important; }
.contact > div { display: grid; grid-template-columns: 152px minmax(0, 1fr); gap: 16px; padding-block: 12px; border-top: 1px solid var(--nx-line); }
.contact dt { font-weight: 400; color: var(--nx-text-2); }
.contact dd { font-variant-numeric: tabular-nums; }
.contact a { color: inherit; }
.map { width: 100%; height: 100%; min-height: 400px; border: 0; border-radius: 12px; background: var(--nx-raised); color-scheme: light; }

/* Preguntas */
.faq details { border-top: 1px solid var(--nx-line); }
.faq details:first-child { border-top: 0; }
.faq summary { padding-block: 20px; font-size: 1.125rem; font-weight: 500; cursor: pointer; }
.faq summary::marker { color: var(--nx-muted); }
.faq summary:hover, .faq summary:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
.faq details p { max-width: 64ch; padding-bottom: 24px; color: var(--nx-text-2); }

/* Pie */
.footer { background: var(--nx-deep); border-top: 1px solid var(--nx-line); }
.footer-inner { display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 3fr) minmax(0, 3fr); gap: 32px; padding-block: 48px; }
.footer-note { margin-top: 12px !important; font-size: 0.875rem; color: var(--nx-muted); }
.footer-links { display: flex; flex-direction: column; align-items: flex-start; }
.footer-links a { padding-block: 6px; color: var(--nx-text-2); text-decoration: none; font-size: 0.9375rem; }
.footer-links a:hover { color: var(--nx-text); text-decoration: underline; }

@media (max-width: 991px) {
  .nav-links, .nav-actions { display: none; }
  .nav-toggle { display: block; }
  .mobile-menu { display: flex; flex-direction: column; padding-block: 8px 16px; }
  .nav .mobile-menu a { padding-block: 12px; font-size: 1.0625rem; }
  .hero-text, .split, .consoles, .promos, .location { grid-template-columns: minmax(0, 1fr); }
  .reasons { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 575px) {
  .wrap { padding-inline: 20px; }
  .section { padding-block: 64px; }
  .section--ruled::before { left: 20px; right: 20px; }
  .hero { padding-top: 40px; }
  .hero-text { margin-bottom: 32px; }
  .shelf-labels { flex-direction: column; }
  .rows > div, .reasons, .about-cols, .footer-inner { grid-template-columns: minmax(0, 1fr); }
  .console-list li { min-height: 64px; font-size: 1.0625rem; gap: 12px; }
  .console-list { column-gap: 16px; }
  .promo-main { padding: 24px; }
  .map { min-height: 320px; }
}
</style>
