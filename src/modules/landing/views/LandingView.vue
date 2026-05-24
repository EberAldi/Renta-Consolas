<template>
  <div class="kairo-root">
    <div class="bg-grid" />

    <!-- ═══════════════ NAV ═══════════════ -->
    <nav class="kairo-nav" :class="{ 'nav-scrolled': scrolled }">
      <div class="nav-inner">
        <div class="nav-brand" @click="scrollTo('inicio')">
          <div class="brand-icon">
            <font-awesome-icon icon="gamepad" />
          </div>
          <span>KAIRO</span>
        </div>

        <ul class="nav-links d-none d-lg-flex">
          <li v-for="link in navLinks" :key="link.id">
            <button class="nav-link-btn" @click="scrollTo(link.id)">{{ link.label }}</button>
          </li>
        </ul>

        <div class="nav-actions d-none d-lg-flex">
          <router-link to="/login" class="btn-ghost">Empleado</router-link>
          <router-link to="/login-cliente" class="btn-primary-sm">Iniciar sesión</router-link>
        </div>

        <button class="hamburger d-lg-none" @click="mobileOpen = !mobileOpen">
          <font-awesome-icon :icon="mobileOpen ? 'times' : 'bars'" />
        </button>
      </div>

      <transition name="slide-nav">
        <div v-if="mobileOpen" class="mobile-menu">
          <button v-for="link in navLinks" :key="link.id" class="mobile-link" @click="scrollTo(link.id)">
            {{ link.label }}
          </button>
          <div class="mobile-actions">
            <router-link to="/login" class="btn-ghost w-100 text-center" @click="mobileOpen=false">Empleado</router-link>
            <router-link to="/login-cliente" class="btn-primary-sm w-100 text-center" @click="mobileOpen=false">Iniciar sesión</router-link>
          </div>
        </div>
      </transition>
    </nav>

    <!-- ═══════════════ HERO ═══════════════ -->
    <section id="inicio" class="hero-section">
      <div class="hero-glow hero-glow--1" />
      <div class="hero-glow hero-glow--2" />

      <div class="container-xl hero-content">
        <div class="row align-items-center gy-5">
          <div class="col-12 col-lg-7">
            <div class="hero-badge animate-on-scroll">
              <font-awesome-icon icon="fire" class="me-2" style="color:#f0ffc3" />
              La nueva forma de rentar videojuegos
            </div>
            <h1 class="hero-title animate-on-scroll">
              Renta tus<br />
              <span class="gradient-text">videojuegos</span><br />
              favoritos
            </h1>
            <p class="hero-sub animate-on-scroll">
              Accede a cientos de títulos sin gastar de más. Elige tu consola, reserva en minutos y disfruta al máximo.
            </p>
            <div class="hero-btns animate-on-scroll">
              <router-link to="/registro" class="btn-hero-primary">
                <font-awesome-icon icon="user-plus" class="me-2" />
                Registrarse gratis
              </router-link>
              <router-link to="/login-cliente" class="btn-hero-ghost">
                Iniciar sesión
                <font-awesome-icon icon="arrow-right" class="ms-2" />
              </router-link>
            </div>
            <p class="hero-employee-link animate-on-scroll">
              ¿Eres empleado?
              <router-link to="/login" style="color:#9ccfff; text-decoration:none; font-weight:600">
                Accede aquí
              </router-link>
            </p>
          </div>

          <div class="col-12 col-lg-5">
            <div class="hero-visual animate-on-scroll">
              <div class="visual-card visual-card--main">
                <div class="vc-header">
                  <div class="vc-dots">
                    <span /><span /><span />
                  </div>
                  <span class="vc-title">Kairo Gaming</span>
                </div>
                <div class="vc-body">
                  <div class="vc-game" v-for="g in previewGames" :key="g.name">
                    <div class="vc-game-icon" :style="{ background: g.bg }">
                      <font-awesome-icon :icon="g.icon" :style="{ color: g.color }" />
                    </div>
                    <div class="vc-game-info">
                      <p class="vc-game-name">{{ g.name }}</p>
                      <p class="vc-game-plat">{{ g.platform }}</p>
                    </div>
                    <span class="vc-game-badge" :style="{ background: g.badgeBg, color: g.badgeColor }">
                      {{ g.status }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="visual-pill visual-pill--top">
                <font-awesome-icon icon="gamepad" class="me-2" style="color:#685aff" />
                +500 títulos
              </div>
              <div class="visual-pill visual-pill--bottom">
                <font-awesome-icon icon="star" class="me-2" style="color:#f0ffc3" />
                4.9 ★ rating
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar animate-on-scroll">
        <div class="container-xl">
          <div class="stats-row">
            <div class="stat-item" v-for="s in stats" :key="s.label">
              <p class="stat-num">{{ s.value }}</p>
              <p class="stat-label">{{ s.label }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ SERVICIOS ═══════════════ -->
    <section id="servicios" class="kairo-section">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">Servicios</span>
          <h2 class="section-title">¿Qué ofrecemos?</h2>
          <p class="section-sub">Todo lo que necesitas para una experiencia de gaming completa</p>
        </div>
        <div class="row g-4 mt-2">
          <div class="col-12 col-sm-6 col-lg-4" v-for="svc in services" :key="svc.title">
            <div class="svc-card animate-on-scroll">
              <div class="svc-icon" :style="{ background: svc.bg, border: '1px solid ' + svc.border }">
                <font-awesome-icon :icon="svc.icon" :style="{ color: svc.color }" />
              </div>
              <h3 class="svc-title">{{ svc.title }}</h3>
              <p class="svc-desc">{{ svc.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ CONSOLAS ═══════════════ -->
    <section id="consolas" class="kairo-section section-alt">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">Plataformas</span>
          <h2 class="section-title">Consolas disponibles</h2>
          <p class="section-sub">Renta para tu plataforma favorita, tenemos todas</p>
        </div>
        <div class="row g-3 mt-2 justify-content-center">
          <div class="col-6 col-md-4 col-lg-2" v-for="c in consoles" :key="c.name">
            <div class="console-card animate-on-scroll" :style="{ '--accent': c.color }">
              <div class="console-icon">
                <font-awesome-icon :icon="c.icon" :style="{ color: c.color, fontSize: '2rem' }" />
              </div>
              <p class="console-name">{{ c.name }}</p>
              <p class="console-count">{{ c.games }}+ juegos</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ PROMOCIONES ═══════════════ -->
    <section id="promociones" class="kairo-section">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">Ofertas</span>
          <h2 class="section-title">Promociones especiales</h2>
          <p class="section-sub">Aprovecha nuestras ofertas y ahorra en cada renta</p>
        </div>

        <div class="promo-carousel animate-on-scroll">
          <div class="promo-track" :style="{ transform: `translateX(-${activePromo * 100}%)` }">
            <div class="promo-slide" v-for="promo in promos" :key="promo.title">
              <div class="promo-card" :style="{ background: promo.gradient }">
                <div class="promo-icon">
                  <font-awesome-icon :icon="promo.icon" />
                </div>
                <div class="promo-badge">{{ promo.badge }}</div>
                <h3 class="promo-title">{{ promo.title }}</h3>
                <p class="promo-desc">{{ promo.desc }}</p>
                <router-link to="/registro" class="promo-cta">
                  Aprovechar oferta <font-awesome-icon icon="arrow-right" class="ms-1" />
                </router-link>
              </div>
            </div>
          </div>

          <div class="promo-dots">
            <button
              v-for="(p, i) in promos"
              :key="i"
              class="promo-dot"
              :class="{ active: activePromo === i }"
              @click="activePromo = i"
            />
          </div>

          <button class="promo-arrow promo-arrow--prev" @click="prevPromo">&#8249;</button>
          <button class="promo-arrow promo-arrow--next" @click="nextPromo">&#8250;</button>
        </div>
      </div>
    </section>

    <!-- ═══════════════ VENTAJAS ═══════════════ -->
    <section id="ventajas" class="kairo-section section-alt">
      <div class="container-xl">
        <div class="row align-items-center gy-5">
          <div class="col-12 col-lg-5 animate-on-scroll">
            <span class="section-tag">Ventajas</span>
            <h2 class="section-title mt-2">¿Por qué elegir<br /><span class="gradient-text">Kairo</span>?</h2>
            <p class="section-sub mt-3">Diseñado para gamers que quieren lo mejor sin complicaciones</p>
            <router-link to="/registro" class="btn-hero-primary mt-4 d-inline-flex">
              Empezar ahora
              <font-awesome-icon icon="arrow-right" class="ms-2" />
            </router-link>
          </div>
          <div class="col-12 col-lg-7">
            <div class="row g-3">
              <div class="col-12 col-sm-6" v-for="v in ventajas" :key="v.title">
                <div class="ventaja-card animate-on-scroll">
                  <div class="ventaja-icon">
                    <font-awesome-icon :icon="v.icon" style="color:#685aff" />
                  </div>
                  <div>
                    <h4 class="ventaja-title">{{ v.title }}</h4>
                    <p class="ventaja-desc">{{ v.desc }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ NOSOTROS ═══════════════ -->
    <section id="nosotros" class="kairo-section">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">La empresa</span>
          <h2 class="section-title">Conócenos</h2>
        </div>
        <div class="row g-4 mt-2 align-items-start">
          <div class="col-12 col-lg-5 animate-on-scroll">
            <div class="about-main-card">
              <div class="about-logo">
                <font-awesome-icon icon="gamepad" style="font-size:2rem; color:#f0ffc3" />
              </div>
              <h3 class="about-name">KAIRO</h3>
              <p class="about-tagline">Gaming · Renta · Experiencia</p>
              <p class="about-text">
                Somos una empresa dedicada a brindar acceso rápido y económico a videojuegos para todas las plataformas, ofreciendo una experiencia sencilla y moderna para nuestros clientes. Creemos que el gaming debe ser accesible para todos.
              </p>
              <div class="about-stats">
                <div class="about-stat">
                  <p class="about-stat-num" style="color:#685aff">2020</p>
                  <p class="about-stat-label">Fundación</p>
                </div>
                <div class="about-stat">
                  <p class="about-stat-num" style="color:#9ccfff">1K+</p>
                  <p class="about-stat-label">Clientes</p>
                </div>
                <div class="about-stat">
                  <p class="about-stat-num" style="color:#f0ffc3">500+</p>
                  <p class="about-stat-label">Títulos</p>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-lg-7">
            <div class="row g-3">
              <div class="col-12 animate-on-scroll">
                <div class="mvv-card mvv-card--mision">
                  <div class="mvv-header">
                    <div class="mvv-icon"><font-awesome-icon icon="rocket" /></div>
                    <h4 class="mvv-title">Misión</h4>
                  </div>
                  <p class="mvv-text">Democratizar el acceso a los videojuegos ofreciendo un servicio de renta confiable, accesible y moderno que permita a cualquier persona disfrutar del gaming sin barreras económicas.</p>
                </div>
              </div>
              <div class="col-12 col-sm-6 animate-on-scroll">
                <div class="mvv-card mvv-card--vision">
                  <div class="mvv-header">
                    <div class="mvv-icon"><font-awesome-icon icon="star" /></div>
                    <h4 class="mvv-title">Visión</h4>
                  </div>
                  <p class="mvv-text">Ser la plataforma líder de renta de videojuegos en México, reconocida por su innovación y experiencia de usuario.</p>
                </div>
              </div>
              <div class="col-12 col-sm-6 animate-on-scroll">
                <div class="mvv-card mvv-card--valores">
                  <div class="mvv-header">
                    <div class="mvv-icon"><font-awesome-icon icon="shield" /></div>
                    <h4 class="mvv-title">Valores</h4>
                  </div>
                  <ul class="mvv-list">
                    <li><font-awesome-icon icon="check" class="me-2" style="color:#6dffaa" />Confianza</li>
                    <li><font-awesome-icon icon="check" class="me-2" style="color:#6dffaa" />Innovación</li>
                    <li><font-awesome-icon icon="check" class="me-2" style="color:#6dffaa" />Accesibilidad</li>
                    <li><font-awesome-icon icon="check" class="me-2" style="color:#6dffaa" />Calidad</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ UBICACIÓN ═══════════════ -->
    <section id="ubicacion" class="kairo-section section-alt">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">Visítanos</span>
          <h2 class="section-title">¿Dónde estamos?</h2>
          <p class="section-sub">Encuéntranos en el corazón de la ciudad</p>
        </div>
        <div class="row g-4 mt-2 align-items-stretch">
          <div class="col-12 col-lg-4 animate-on-scroll">
            <div class="contact-card h-100">
              <h3 class="contact-title">Información de contacto</h3>
              <div class="contact-items">
                <div class="contact-item">
                  <div class="contact-icon"><font-awesome-icon icon="location-dot" /></div>
                  <div>
                    <p class="contact-label">Dirección</p>
                    <p class="contact-value">Av. Universidad #123<br />Col. Centro, Oaxaca, México</p>
                  </div>
                </div>
                <div class="contact-item">
                  <div class="contact-icon"><font-awesome-icon icon="phone" /></div>
                  <div>
                    <p class="contact-label">Teléfono</p>
                    <p class="contact-value">+52 (951) 123 4567</p>
                  </div>
                </div>
                <div class="contact-item">
                  <div class="contact-icon"><font-awesome-icon icon="envelope" /></div>
                  <div>
                    <p class="contact-label">Correo</p>
                    <p class="contact-value">hola@kairo.mx</p>
                  </div>
                </div>
                <div class="contact-item">
                  <div class="contact-icon"><font-awesome-icon icon="clock" /></div>
                  <div>
                    <p class="contact-label">Horarios</p>
                    <p class="contact-value">Lun–Vie: 10am – 10pm<br />Sáb–Dom: 9am – 11pm</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-8 animate-on-scroll">
            <div class="map-wrapper">
              <iframe
                src="https://www.openstreetmap.org/export/embed.html?bbox=-96.7453%2C17.0619%2C-96.7153%2C17.0819&layer=mapnik&marker=17.0719%2C-96.7303"
                width="100%"
                height="100%"
                style="border:0; min-height:340px"
                loading="lazy"
                title="Ubicación Kairo"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ FAQ ═══════════════ -->
    <section id="faq" class="kairo-section">
      <div class="container-xl">
        <div class="section-header animate-on-scroll">
          <span class="section-tag">FAQ</span>
          <h2 class="section-title">Preguntas frecuentes</h2>
          <p class="section-sub">Resolvemos tus dudas rápidamente</p>
        </div>
        <div class="faq-list mt-4">
          <div
            v-for="(faq, i) in faqs"
            :key="i"
            class="faq-item animate-on-scroll"
            :class="{ 'faq-open': activeFaq === i }"
          >
            <button class="faq-question" @click="toggleFaq(i)">
              <span>{{ faq.q }}</span>
              <font-awesome-icon :icon="activeFaq === i ? 'chevron-up' : 'chevron-down'" class="faq-chevron" />
            </button>
            <div class="faq-answer" :class="{ 'faq-answer--open': activeFaq === i }">
              <p>{{ faq.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ FOOTER ═══════════════ -->
    <footer class="kairo-footer">
      <div class="container-xl">
        <div class="row g-5 mb-5">
          <!-- Brand -->
          <div class="col-12 col-md-4">
            <div class="footer-brand">
              <div class="brand-icon"><font-awesome-icon icon="gamepad" /></div>
              <span>KAIRO</span>
            </div>
            <p class="footer-desc">La mejor plataforma de renta de videojuegos. Accede a cientos de títulos en todas las consolas.</p>
            <div class="footer-social">
              <a href="#" class="social-btn" aria-label="Facebook">
                <font-awesome-icon :icon="['fab', 'facebook']" />
              </a>
              <a href="#" class="social-btn" aria-label="Instagram">
                <font-awesome-icon :icon="['fab', 'instagram']" />
              </a>
              <a href="#" class="social-btn" aria-label="TikTok">
                <font-awesome-icon :icon="['fab', 'tiktok']" />
              </a>
            </div>
          </div>

          <!-- Links rápidos -->
          <div class="col-6 col-md-2">
            <h4 class="footer-heading">Navegación</h4>
            <ul class="footer-links">
              <li v-for="link in navLinks" :key="link.id">
                <button class="footer-link" @click="scrollTo(link.id)">{{ link.label }}</button>
              </li>
            </ul>
          </div>

          <!-- Acceso -->
          <div class="col-6 col-md-2">
            <h4 class="footer-heading">Acceso</h4>
            <ul class="footer-links">
              <li><router-link to="/login-cliente" class="footer-link">Login Cliente</router-link></li>
              <li><router-link to="/login" class="footer-link">Login Empleado</router-link></li>
              <li><router-link to="/registro" class="footer-link">Registrarse</router-link></li>
            </ul>
          </div>

          <!-- Contacto -->
          <div class="col-12 col-md-4">
            <h4 class="footer-heading">Contacto</h4>
            <div class="footer-contact">
              <p><font-awesome-icon icon="location-dot" class="me-2" style="color:#685aff" />Av. Universidad #123, Oaxaca, Méx.</p>
              <p><font-awesome-icon icon="phone" class="me-2" style="color:#685aff" />+52 (951) 123 4567</p>
              <p><font-awesome-icon icon="envelope" class="me-2" style="color:#685aff" />hola@kairo.mx</p>
              <p><font-awesome-icon icon="globe" class="me-2" style="color:#685aff" />www.kairo.mx</p>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p style="color:rgba(255,255,255,0.25); font-size:0.82rem; margin:0">
            © {{ new Date().getFullYear() }} KAIRO Gaming · Todos los derechos reservados · Oaxaca, México
          </p>
          <div class="footer-badges">
            <span class="footer-badge">Términos</span>
            <span class="footer-badge">Privacidad</span>
            <span class="footer-badge">Cookies</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'KairoLanding',

  data() {
    return {
      scrolled: false,
      mobileOpen: false,
      activePromo: 0,
      promoTimer: null,
      activeFaq: null,
      observer: null,

      navLinks: [
        { id: 'servicios',  label: 'Servicios' },
        { id: 'consolas',   label: 'Consolas' },
        { id: 'promociones',label: 'Promociones' },
        { id: 'nosotros',   label: 'Nosotros' },
        { id: 'ubicacion',  label: 'Ubicación' },
        { id: 'faq',        label: 'FAQ' },
      ],

      previewGames: [
        { name: 'Spider-Man 2', platform: 'PlayStation 5', icon: ['fab','playstation'], bg: 'rgba(0,120,255,0.15)', color: '#4fc3f7', status: 'Disponible', badgeBg: 'rgba(109,255,170,0.15)', badgeColor: '#6dffaa' },
        { name: 'Halo Infinite', platform: 'Xbox Series X', icon: ['fab','xbox'], bg: 'rgba(16,185,129,0.15)', color: '#6dffaa', status: 'Rentado', badgeBg: 'rgba(255,107,107,0.15)', badgeColor: '#ff6b6b' },
        { name: 'Zelda TotK',   platform: 'Nintendo Switch', icon: 'gamepad', bg: 'rgba(240,255,195,0.12)', color: '#f0ffc3', status: 'Disponible', badgeBg: 'rgba(109,255,170,0.15)', badgeColor: '#6dffaa' },
      ],

      stats: [
        { value: '+500', label: 'Videojuegos' },
        { value: '6',    label: 'Consolas' },
        { value: '+1K',  label: 'Clientes' },
        { value: '4.9★', label: 'Calificación' },
      ],

      services: [
        { icon: 'compact-disc',      color: '#685aff', bg: 'rgba(104,90,255,0.12)', border: 'rgba(104,90,255,0.25)', title: 'Renta física y digital',   desc: 'Accede a juegos físicos y digitales en todas las plataformas disponibles.' },
        { icon: 'magnifying-glass',  color: '#9ccfff', bg: 'rgba(156,207,255,0.1)', border: 'rgba(156,207,255,0.2)', title: 'Catálogo actualizado',      desc: 'Nuevos títulos cada semana para mantenerte al día con los lanzamientos.' },
        { icon: 'calendar-check',    color: '#f0ffc3', bg: 'rgba(240,255,195,0.1)', border: 'rgba(240,255,195,0.2)', title: 'Reservación anticipada',    desc: 'Aparta tu juego con anticipación y asegura tu sesión de gaming.' },
        { icon: 'medal',             color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.2)',  title: 'Membresías premium',        desc: 'Descuentos exclusivos, acceso anticipado y beneficios especiales.' },
        { icon: 'headphones',        color: '#6dffaa', bg: 'rgba(109,255,170,0.1)', border: 'rgba(109,255,170,0.2)', title: 'Soporte al cliente',        desc: 'Asistencia rápida y amigable ante cualquier duda o inconveniente.' },
        { icon: 'history',           color: '#ff6b6b', bg: 'rgba(255,107,107,0.1)', border: 'rgba(255,107,107,0.2)', title: 'Historial de rentas',       desc: 'Revisa todas tus rentas pasadas y gestiona tus reservas fácilmente.' },
      ],

      consoles: [
        { name: 'PlayStation 5',  icon: ['fab','playstation'], color: '#4fc3f7', games: 80  },
        { name: 'Xbox Series X',  icon: ['fab','xbox'],         color: '#6dffaa', games: 70  },
        { name: 'Nintendo Switch',icon: 'gamepad',              color: '#f0ffc3', games: 60  },
        { name: 'PC',             icon: 'desktop',              color: '#9ccfff', games: 120 },
        { name: 'PlayStation 4',  icon: ['fab','playstation'],  color: '#a78bfa', games: 95  },
        { name: 'Xbox One',       icon: ['fab','xbox'],         color: '#34d399', games: 55  },
      ],

      promos: [
        {
          icon: 'gift',
          badge: 'Nuevos usuarios',
          title: 'Primera renta gratis',
          desc: 'Regístrate hoy y disfruta tu primer videojuego sin costo alguno. ¡Sin condiciones ocultas!',
          gradient: 'linear-gradient(135deg, #1a0545 0%, #2d1b69 50%, #0d0d1a 100%)',
        },
        {
          icon: 'percent',
          badge: 'Fines de semana',
          title: '2×1 en videojuegos',
          desc: 'Cada sábado y domingo lleva dos videojuegos por el precio de uno. ¡La mejor excusa para maratonear!',
          gradient: 'linear-gradient(135deg, #0a2a1a 0%, #1a4a30 50%, #0d0d1a 100%)',
        },
        {
          icon: 'medal',
          badge: 'Miembros premium',
          title: '20% de descuento',
          desc: 'Suscríbete a nuestro plan premium y obtén 20% de descuento en todas tus rentas del mes.',
          gradient: 'linear-gradient(135deg, #1a1200 0%, #3d2d00 50%, #0d0d1a 100%)',
        },
        {
          icon: 'trophy',
          badge: 'Programa de puntos',
          title: 'Acumula y canjea',
          desc: 'Gana puntos en cada renta y canjéalos por videojuegos gratis, descuentos o accesorios.',
          gradient: 'linear-gradient(135deg, #1a001a 0%, #3d003d 50%, #0d0d1a 100%)',
        },
      ],

      ventajas: [
        { icon: 'compact-disc',  title: 'Amplio catálogo',        desc: 'Más de 500 títulos en todos los géneros y plataformas.' },
        { icon: 'gamepad',       title: 'Multi-consola',          desc: 'Compatible con PS5, Xbox, Switch, PC, PS4 y Xbox One.' },
        { icon: 'bolt',          title: 'Reservas express',       desc: 'Proceso de renta en menos de 2 minutos desde tu celular.' },
        { icon: 'tag',           title: 'Precios accesibles',     desc: 'Desde $30 MXN por hora. Las mejores tarifas del mercado.' },
        { icon: 'star',          title: 'Nuevos lanzamientos',    desc: 'Actualizamos el catálogo cada semana con los últimos títulos.' },
        { icon: 'shield',        title: 'Garantía de calidad',    desc: 'Todos los discos y cuentas verificados antes de la entrega.' },
      ],

      faqs: [
        { q: '¿Cuánto dura una renta?',           a: 'Las rentas pueden ser por hora, día o semana según el plan que elijas. La renta mínima es de 1 hora y puedes extender en cualquier momento desde la app.' },
        { q: '¿Puedo apartar un juego?',           a: '¡Claro! Puedes reservar un juego con hasta 7 días de anticipación desde tu cuenta de cliente. Si el juego está disponible, queda asegurado para ti.' },
        { q: '¿Qué pasa si entrego tarde?',        a: 'Se cobran $10 MXN por cada hora adicional. Te notificamos con 30 minutos de anticipación para que puedas extender o devolver a tiempo.' },
        { q: '¿Cómo funcionan las membresías?',    a: 'Tenemos planes mensual y anual. Los miembros obtienen descuentos del 20%, acceso anticipado a nuevos títulos y soporte prioritario.' },
        { q: '¿Puedo rentar en varias consolas?',  a: 'Sí, manejamos títulos para PS5, Xbox Series X/S, Nintendo Switch, PC, PS4 y Xbox One. Solo selecciona tu plataforma al rentar.' },
        { q: '¿Cómo acumulo puntos?',              a: 'Ganas 10 puntos por cada hora de renta. 100 puntos = $10 MXN de descuento en tu próxima renta. Los puntos no expiran.' },
      ],
    }
  },

  mounted() {
    window.addEventListener('scroll', this.handleScroll, { passive: true })
    this.promoTimer = setInterval(this.nextPromo, 5000)
    this.$nextTick(() => this.setupObserver())
  },

  beforeUnmount() {
    window.removeEventListener('scroll', this.handleScroll)
    clearInterval(this.promoTimer)
    if (this.observer) this.observer.disconnect()
  },

  methods: {
    handleScroll() {
      this.scrolled = window.scrollY > 60
    },
    scrollTo(id) {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      this.mobileOpen = false
    },
    nextPromo() {
      this.activePromo = (this.activePromo + 1) % this.promos.length
    },
    prevPromo() {
      this.activePromo = (this.activePromo - 1 + this.promos.length) % this.promos.length
    },
    toggleFaq(i) {
      this.activeFaq = this.activeFaq === i ? null : i
    },
    setupObserver() {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            this.observer.unobserve(e.target)
          }
        })
      }, { threshold: 0.12 })
      document.querySelectorAll('.animate-on-scroll').forEach(el => this.observer.observe(el))
    },
  },
}
</script>

<style scoped>
/* ─── BASE ─── */
.kairo-root {
  min-height: 100vh;
  background-color: #0d0d1a;
  color: #fff;
  font-family: 'Inter', -apple-system, sans-serif;
  position: relative;
}
.bg-grid {
  position: fixed;
  inset: 0;
  background-image:
    linear-gradient(rgba(104,90,255,0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(104,90,255,0.055) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
  z-index: 0;
}

/* ─── ANIMATIONS ─── */
.animate-on-scroll {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.animate-on-scroll.visible {
  opacity: 1;
  transform: translateY(0);
}

/* ─── GRADIENT TEXT ─── */
.gradient-text {
  background: linear-gradient(135deg, #685aff 0%, #9ccfff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* ─── NAV ─── */
.kairo-nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 200;
  transition: background 0.3s, border-color 0.3s;
}
.nav-scrolled {
  background: rgba(13,13,26,0.92);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(104,90,255,0.15);
}
.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}
.nav-brand {
  display: flex; align-items: center; gap: 0.6rem;
  font-weight: 900; font-size: 1.25rem; letter-spacing: 0.14em;
  color: #fff; cursor: pointer; text-decoration: none;
}
.brand-icon {
  width: 36px; height: 36px;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1rem;
  box-shadow: 0 0 16px rgba(104,90,255,0.4);
}
.nav-links { list-style: none; margin: 0; padding: 0; display: flex; gap: 0.25rem; }
.nav-link-btn {
  background: none; border: none;
  color: rgba(255,255,255,0.55); font-size: 0.875rem; font-weight: 500;
  padding: 0.4rem 0.8rem; border-radius: 0.5rem; cursor: pointer;
  transition: color 0.2s, background 0.2s;
}
.nav-link-btn:hover { color: #fff; background: rgba(255,255,255,0.06); }
.nav-actions { display: flex; align-items: center; gap: 0.75rem; }
.btn-ghost {
  color: rgba(255,255,255,0.6); font-size: 0.875rem; font-weight: 500;
  padding: 0.45rem 1rem; border-radius: 0.5rem; text-decoration: none;
  transition: color 0.2s, background 0.2s;
}
.btn-ghost:hover { color: #fff; background: rgba(255,255,255,0.07); }
.btn-primary-sm {
  background: #685aff; color: #fff; font-size: 0.875rem; font-weight: 600;
  padding: 0.45rem 1.1rem; border-radius: 0.5rem; text-decoration: none;
  transition: opacity 0.2s, box-shadow 0.2s;
}
.btn-primary-sm:hover { opacity: 0.88; box-shadow: 0 4px 16px rgba(104,90,255,0.4); color: #fff; }
.hamburger {
  background: none; border: none;
  color: rgba(255,255,255,0.6); font-size: 1.2rem; cursor: pointer;
  padding: 0.4rem; transition: color 0.2s;
}
.hamburger:hover { color: #fff; }
/* Mobile menu */
.mobile-menu {
  background: rgba(13,13,26,0.97);
  border-bottom: 1px solid rgba(104,90,255,0.15);
  padding: 1rem 1.5rem;
  display: flex; flex-direction: column; gap: 0.25rem;
}
.mobile-link {
  background: none; border: none; text-align: left;
  color: rgba(255,255,255,0.65); font-size: 0.95rem; font-weight: 500;
  padding: 0.65rem 0.75rem; border-radius: 0.5rem; cursor: pointer;
  transition: color 0.2s, background 0.2s; width: 100%;
}
.mobile-link:hover { color: #fff; background: rgba(255,255,255,0.06); }
.mobile-actions { display: flex; flex-direction: column; gap: 0.5rem; margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid rgba(255,255,255,0.07); }
.slide-nav-enter-active, .slide-nav-leave-active { transition: all 0.22s ease; }
.slide-nav-enter-from, .slide-nav-leave-to { opacity: 0; transform: translateY(-8px); }

/* ─── HERO ─── */
.hero-section {
  position: relative;
  padding: 140px 0 0;
  overflow: hidden;
  z-index: 1;
}
.hero-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}
.hero-glow--1 {
  top: -80px; left: 10%;
  width: 600px; height: 600px;
  background: radial-gradient(ellipse, rgba(104,90,255,0.14) 0%, transparent 70%);
}
.hero-glow--2 {
  top: 40%; right: 5%;
  width: 400px; height: 400px;
  background: radial-gradient(ellipse, rgba(156,207,255,0.09) 0%, transparent 70%);
}
.hero-content { padding: 0 1.5rem; }
.hero-badge {
  display: inline-flex; align-items: center;
  padding: 0.4rem 1rem; border-radius: 2rem; margin-bottom: 1.5rem;
  background: rgba(240,255,195,0.08);
  border: 1px solid rgba(240,255,195,0.2);
  font-size: 0.82rem; font-weight: 600; color: #f0ffc3;
  letter-spacing: 0.02em;
}
.hero-title {
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  font-weight: 900; line-height: 1.08;
  color: #fff; margin-bottom: 1.25rem;
}
.hero-sub {
  font-size: 1.05rem; color: rgba(255,255,255,0.5);
  line-height: 1.7; max-width: 480px; margin-bottom: 2rem;
}
.hero-btns { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-bottom: 1rem; }
.btn-hero-primary {
  display: inline-flex; align-items: center;
  padding: 0.75rem 1.75rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  color: #0d0d1a; font-weight: 700; font-size: 0.95rem;
  border-radius: 0.6rem; text-decoration: none;
  transition: opacity 0.2s, box-shadow 0.2s;
  border: none; cursor: pointer;
}
.btn-hero-primary:hover { opacity: 0.88; box-shadow: 0 6px 24px rgba(104,90,255,0.4); color: #0d0d1a; }
.btn-hero-ghost {
  display: inline-flex; align-items: center;
  padding: 0.75rem 1.75rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.8); font-weight: 600; font-size: 0.95rem;
  border-radius: 0.6rem; text-decoration: none;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}
.btn-hero-ghost:hover { background: rgba(255,255,255,0.09); border-color: rgba(255,255,255,0.25); color: #fff; }
.hero-employee-link { font-size: 0.85rem; color: rgba(255,255,255,0.35); margin-top: 0.5rem; }

/* Hero Visual */
.hero-visual { position: relative; padding: 1.5rem 0; }
.visual-card--main {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(104,90,255,0.22);
  border-radius: 1.2rem;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(104,90,255,0.15);
}
.vc-header {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.85rem 1.25rem;
  background: rgba(255,255,255,0.03);
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.vc-dots { display: flex; gap: 0.35rem; }
.vc-dots span {
  width: 10px; height: 10px; border-radius: 50%;
  background: rgba(255,255,255,0.15);
}
.vc-dots span:first-child { background: #ff6b6b; }
.vc-dots span:nth-child(2) { background: #f0ffc3; }
.vc-dots span:last-child { background: #6dffaa; }
.vc-title { font-size: 0.8rem; font-weight: 600; color: rgba(255,255,255,0.5); margin-left: 0.25rem; }
.vc-body { padding: 1rem; display: flex; flex-direction: column; gap: 0.65rem; }
.vc-game {
  display: flex; align-items: center; gap: 0.85rem;
  padding: 0.75rem 0.85rem; border-radius: 0.65rem;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.06);
  transition: background 0.2s;
}
.vc-game:hover { background: rgba(104,90,255,0.07); }
.vc-game-icon {
  width: 38px; height: 38px; border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 1rem; flex-shrink: 0;
}
.vc-game-info { flex: 1; min-width: 0; }
.vc-game-name { font-size: 0.8rem; font-weight: 700; color: #fff; margin: 0 0 0.1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.vc-game-plat { font-size: 0.7rem; color: rgba(255,255,255,0.35); margin: 0; }
.vc-game-badge { padding: 0.15rem 0.55rem; border-radius: 2rem; font-size: 0.68rem; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
.visual-pill {
  position: absolute;
  display: flex; align-items: center;
  padding: 0.5rem 0.85rem;
  background: rgba(13,13,26,0.9);
  border: 1px solid rgba(104,90,255,0.3);
  border-radius: 2rem;
  font-size: 0.78rem; font-weight: 600; color: rgba(255,255,255,0.8);
  backdrop-filter: blur(8px);
  animation: float 3s ease-in-out infinite;
}
.visual-pill--top { top: 0; right: -10px; animation-delay: 0s; }
.visual-pill--bottom { bottom: 10px; left: -10px; animation-delay: 1.5s; }
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}

/* Stats bar */
.stats-bar {
  margin-top: 5rem;
  padding: 2rem 1.5rem;
  border-top: 1px solid rgba(255,255,255,0.06);
  background: rgba(255,255,255,0.015);
}
.stats-row {
  display: flex; flex-wrap: wrap; justify-content: space-around;
  gap: 1.5rem;
}
.stat-item { text-align: center; }
.stat-num { font-size: 2.2rem; font-weight: 900; color: #fff; margin: 0; line-height: 1; }
.stat-label { font-size: 0.82rem; color: rgba(255,255,255,0.4); margin: 0.3rem 0 0; }

/* ─── SECTIONS ─── */
.kairo-section { padding: 6rem 1.5rem; position: relative; z-index: 1; }
.section-alt { background: rgba(255,255,255,0.015); }
.section-header { text-align: center; max-width: 620px; margin: 0 auto; }
.section-tag {
  display: inline-block;
  padding: 0.3rem 0.9rem; border-radius: 2rem;
  background: rgba(104,90,255,0.15);
  border: 1px solid rgba(104,90,255,0.3);
  font-size: 0.75rem; font-weight: 700; color: #9ccfff;
  text-transform: uppercase; letter-spacing: 0.08em;
  margin-bottom: 0.85rem;
}
.section-title {
  font-size: clamp(1.7rem, 4vw, 2.5rem);
  font-weight: 900; color: #fff;
  margin: 0 0 0.75rem; line-height: 1.15;
}
.section-sub { font-size: 0.95rem; color: rgba(255,255,255,0.45); margin: 0; line-height: 1.7; }

/* ─── SERVICES ─── */
.svc-card {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem; padding: 1.75rem 1.5rem;
  height: 100%;
  transition: transform 0.22s, border-color 0.22s, box-shadow 0.22s;
}
.svc-card:hover {
  transform: translateY(-5px);
  border-color: rgba(104,90,255,0.3);
  box-shadow: 0 12px 35px rgba(104,90,255,0.12);
}
.svc-icon {
  width: 52px; height: 52px; border-radius: 0.75rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.3rem; margin-bottom: 1.1rem;
}
.svc-title { font-size: 0.95rem; font-weight: 700; color: #fff; margin: 0 0 0.5rem; }
.svc-desc  { font-size: 0.85rem; color: rgba(255,255,255,0.45); margin: 0; line-height: 1.65; }

/* ─── CONSOLES ─── */
.console-card {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem; padding: 1.75rem 1rem;
  text-align: center; cursor: default;
  transition: transform 0.22s, border-color 0.22s, box-shadow 0.22s;
}
.console-card:hover {
  transform: translateY(-5px);
  border-color: var(--accent, #685aff);
  box-shadow: 0 10px 30px rgba(104,90,255,0.15);
}
.console-icon { font-size: 2rem; margin-bottom: 0.85rem; }
.console-name  { font-size: 0.82rem; font-weight: 700; color: #fff; margin: 0 0 0.2rem; }
.console-count { font-size: 0.72rem; color: rgba(255,255,255,0.35); margin: 0; }

/* ─── PROMOS CAROUSEL ─── */
.promo-carousel {
  position: relative; overflow: hidden;
  border-radius: 1.25rem;
  border: 1px solid rgba(255,255,255,0.07);
  margin-top: 2rem;
}
.promo-track {
  display: flex;
  transition: transform 0.5s cubic-bezier(.4,0,.2,1);
}
.promo-slide { flex: 0 0 100%; }
.promo-card {
  padding: 3.5rem 3rem;
  min-height: 280px;
  display: flex; flex-direction: column; align-items: flex-start;
  position: relative; overflow: hidden;
}
.promo-card::before {
  content: '';
  position: absolute; inset: 0;
  background: rgba(13,13,26,0.4);
  pointer-events: none;
}
.promo-icon {
  font-size: 2.5rem; color: rgba(255,255,255,0.15);
  position: absolute; top: 2rem; right: 2.5rem;
  z-index: 1;
}
.promo-badge {
  position: relative; z-index: 1;
  display: inline-block; margin-bottom: 1rem;
  padding: 0.3rem 0.85rem; border-radius: 2rem;
  background: rgba(255,255,255,0.12);
  font-size: 0.75rem; font-weight: 700;
  color: rgba(255,255,255,0.8); letter-spacing: 0.05em;
}
.promo-title {
  position: relative; z-index: 1;
  font-size: clamp(1.4rem, 3vw, 2rem); font-weight: 900; color: #fff;
  margin: 0 0 0.75rem;
}
.promo-desc {
  position: relative; z-index: 1;
  font-size: 0.9rem; color: rgba(255,255,255,0.6);
  margin: 0 0 1.5rem; max-width: 480px; line-height: 1.7;
}
.promo-cta {
  position: relative; z-index: 1;
  display: inline-flex; align-items: center;
  padding: 0.6rem 1.4rem;
  background: rgba(255,255,255,0.12);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 0.5rem; color: #fff; font-weight: 600; font-size: 0.875rem;
  text-decoration: none; transition: background 0.2s;
}
.promo-cta:hover { background: rgba(255,255,255,0.2); color: #fff; }
.promo-dots {
  position: absolute; bottom: 1.25rem; left: 50%;
  transform: translateX(-50%);
  display: flex; gap: 0.4rem; z-index: 10;
}
.promo-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: rgba(255,255,255,0.25); border: none; cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.promo-dot.active { background: #fff; transform: scale(1.3); }
.promo-arrow {
  position: absolute; top: 50%; transform: translateY(-50%);
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);
  color: #fff; font-size: 1.4rem; cursor: pointer; z-index: 10;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.2s;
}
.promo-arrow:hover { background: rgba(255,255,255,0.2); }
.promo-arrow--prev { left: 1rem; }
.promo-arrow--next { right: 1rem; }

/* ─── VENTAJAS ─── */
.ventaja-card {
  display: flex; align-items: flex-start; gap: 1rem;
  padding: 1.25rem;
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.85rem;
  transition: transform 0.2s, border-color 0.2s;
}
.ventaja-card:hover { transform: translateY(-3px); border-color: rgba(104,90,255,0.25); }
.ventaja-icon {
  width: 40px; height: 40px; flex-shrink: 0;
  background: rgba(104,90,255,0.12);
  border: 1px solid rgba(104,90,255,0.22);
  border-radius: 0.6rem;
  display: flex; align-items: center; justify-content: center;
  font-size: 1rem;
}
.ventaja-title { font-size: 0.9rem; font-weight: 700; color: #fff; margin: 0 0 0.25rem; }
.ventaja-desc  { font-size: 0.8rem; color: rgba(255,255,255,0.4); margin: 0; line-height: 1.55; }

/* ─── ABOUT ─── */
.about-main-card {
  background: rgba(104,90,255,0.06);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 1.25rem; padding: 2.25rem;
  text-align: center; height: 100%;
}
.about-logo {
  width: 72px; height: 72px; margin: 0 auto 1rem;
  background: linear-gradient(135deg, #685aff, #9ccfff);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 30px rgba(104,90,255,0.4);
}
.about-name { font-size: 1.6rem; font-weight: 900; color: #fff; margin: 0 0 0.2rem; letter-spacing: 0.15em; }
.about-tagline { font-size: 0.78rem; color: rgba(255,255,255,0.35); margin: 0 0 1.25rem; letter-spacing: 0.08em; }
.about-text { font-size: 0.875rem; color: rgba(255,255,255,0.5); line-height: 1.75; margin: 0 0 1.75rem; }
.about-stats { display: flex; justify-content: space-around; padding-top: 1.25rem; border-top: 1px solid rgba(255,255,255,0.07); }
.about-stat-num { font-size: 1.5rem; font-weight: 900; margin: 0 0 0.2rem; }
.about-stat-label { font-size: 0.72rem; color: rgba(255,255,255,0.35); margin: 0; }

.mvv-card {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1rem; padding: 1.5rem; height: 100%;
}
.mvv-card--mision { border-color: rgba(104,90,255,0.2); }
.mvv-card--vision  { border-color: rgba(156,207,255,0.2); }
.mvv-card--valores { border-color: rgba(109,255,170,0.2); }
.mvv-header { display: flex; align-items: center; gap: 0.85rem; margin-bottom: 0.85rem; }
.mvv-icon {
  width: 38px; height: 38px;
  background: rgba(104,90,255,0.15);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: #685aff; flex-shrink: 0;
}
.mvv-title { font-size: 0.95rem; font-weight: 800; color: #fff; margin: 0; }
.mvv-text { font-size: 0.83rem; color: rgba(255,255,255,0.45); margin: 0; line-height: 1.7; }
.mvv-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.35rem; }
.mvv-list li { font-size: 0.83rem; color: rgba(255,255,255,0.55); }

/* ─── LOCATION ─── */
.contact-card {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 1.25rem; padding: 2rem;
}
.contact-title { font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0 0 1.5rem; }
.contact-items { display: flex; flex-direction: column; gap: 1.25rem; }
.contact-item { display: flex; align-items: flex-start; gap: 1rem; }
.contact-icon {
  width: 38px; height: 38px; flex-shrink: 0;
  background: rgba(104,90,255,0.12);
  border: 1px solid rgba(104,90,255,0.2);
  border-radius: 0.6rem;
  display: flex; align-items: center; justify-content: center;
  color: #685aff; font-size: 0.9rem;
}
.contact-label { font-size: 0.72rem; color: rgba(255,255,255,0.35); margin: 0 0 0.2rem; text-transform: uppercase; letter-spacing: 0.06em; }
.contact-value { font-size: 0.875rem; color: rgba(255,255,255,0.7); margin: 0; line-height: 1.55; }
.map-wrapper {
  border-radius: 1.25rem; overflow: hidden;
  border: 1px solid rgba(255,255,255,0.07);
  height: 100%; min-height: 340px;
  filter: invert(0.9) hue-rotate(180deg) brightness(0.75) saturate(0.8);
}

/* ─── FAQ ─── */
.faq-list { max-width: 740px; margin: 0 auto; display: flex; flex-direction: column; gap: 0.65rem; }
.faq-item {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 0.85rem;
  overflow: hidden;
  transition: border-color 0.2s;
}
.faq-open { border-color: rgba(104,90,255,0.3); }
.faq-question {
  width: 100%; background: none; border: none; text-align: left;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.15rem 1.35rem;
  font-size: 0.925rem; font-weight: 600; color: #fff; cursor: pointer;
  transition: color 0.2s;
}
.faq-question:hover { color: #9ccfff; }
.faq-chevron { flex-shrink: 0; color: rgba(255,255,255,0.4); transition: transform 0.25s; font-size: 0.8rem; }
.faq-open .faq-chevron { color: #685aff; }
.faq-answer {
  max-height: 0; overflow: hidden;
  transition: max-height 0.35s ease, padding 0.25s;
}
.faq-answer--open { max-height: 200px; }
.faq-answer p {
  padding: 0 1.35rem 1.15rem;
  font-size: 0.875rem; color: rgba(255,255,255,0.5);
  line-height: 1.75; margin: 0;
}

/* ─── FOOTER ─── */
.kairo-footer {
  background: rgba(0,0,0,0.35);
  border-top: 1px solid rgba(255,255,255,0.06);
  padding: 4rem 1.5rem 2rem;
  position: relative; z-index: 1;
}
.footer-brand {
  display: flex; align-items: center; gap: 0.6rem;
  font-weight: 900; font-size: 1.15rem; letter-spacing: 0.14em;
  color: #fff; margin-bottom: 0.85rem;
}
.footer-desc { font-size: 0.85rem; color: rgba(255,255,255,0.35); line-height: 1.7; margin: 0 0 1.25rem; max-width: 280px; }
.footer-social { display: flex; gap: 0.5rem; }
.social-btn {
  width: 36px; height: 36px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 0.5rem;
  display: flex; align-items: center; justify-content: center;
  color: rgba(255,255,255,0.5); font-size: 0.9rem;
  text-decoration: none; transition: background 0.2s, color 0.2s, border-color 0.2s;
}
.social-btn:hover { background: rgba(104,90,255,0.2); color: #9ccfff; border-color: rgba(104,90,255,0.4); }
.footer-heading { font-size: 0.8rem; font-weight: 700; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 1rem; }
.footer-links { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.4rem; }
.footer-link {
  background: none; border: none; padding: 0; text-align: left;
  font-size: 0.875rem; color: rgba(255,255,255,0.4); cursor: pointer;
  text-decoration: none; transition: color 0.2s;
}
.footer-link:hover { color: rgba(255,255,255,0.8); }
.footer-contact { display: flex; flex-direction: column; gap: 0.6rem; }
.footer-contact p { font-size: 0.875rem; color: rgba(255,255,255,0.45); margin: 0; }
.footer-bottom {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
  padding-top: 1.75rem;
  border-top: 1px solid rgba(255,255,255,0.06);
  margin-top: 1rem;
}
.footer-badges { display: flex; gap: 0.5rem; }
.footer-badge {
  padding: 0.2rem 0.65rem; border-radius: 2rem;
  background: rgba(255,255,255,0.05);
  font-size: 0.72rem; color: rgba(255,255,255,0.3); cursor: pointer;
}
.footer-badge:hover { color: rgba(255,255,255,0.6); }
</style>
