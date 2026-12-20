import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import 'bootstrap/dist/css/bootstrap.min.css'
import './assets/nxsus.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
  faUser, faGamepad, faLock, faEnvelope, faEye, faEyeSlash,
  faSignInAlt, faUserPlus, faBars, faTimes, faHome, faClock,
  faTag, faChartBar, faCog, faShoppingCart, faSignOutAlt,
  faCompactDisc, faToggleOn, faTrash, faToggleOff, faDesktop,
  faPlus, faHamburger, faBoxOpen, faWineBottle, faHeadset,
  faCashRegister, faFileAlt, faStopwatch, faCreditCard, faPen, faFloppyDisk, faQrcode,
  // landing icons
  faStar, faLocationDot, faPhone, faCheck, faTrophy, faShield,
  faRocket, faBolt, faMagnifyingGlass, faCalendarCheck, faUsers,
  faMedal, faPercent, faGift, faFire, faChevronDown, faChevronUp,
  faGlobe, faCircleCheck, faQuestion, faArrowRight, faInfinity,
  faHistory, faHeadphones,
} from '@fortawesome/free-solid-svg-icons'
import {
  faPlaystation, faWatchmanMonitoring, faXbox,
  faFacebook, faInstagram, faTiktok,
} from '@fortawesome/free-brands-svg-icons'

library.add(
  faUser, faGamepad, faLock, faEnvelope, faEye, faEyeSlash,
  faSignInAlt, faUserPlus, faBars, faTimes, faHome, faClock,
  faTag, faChartBar, faCog, faShoppingCart, faSignOutAlt,
  faCompactDisc, faToggleOn, faTrash, faToggleOff, faDesktop,
  faPlus, faPlaystation, faXbox, faHamburger, faBoxOpen,
  faWineBottle, faHeadset, faWatchmanMonitoring, faCashRegister,
  faFileAlt, faStopwatch, faCreditCard, faPen, faFloppyDisk, faQrcode,
  // landing
  faStar, faLocationDot, faPhone, faCheck, faTrophy, faShield,
  faRocket, faBolt, faMagnifyingGlass, faCalendarCheck, faUsers,
  faMedal, faPercent, faGift, faFire, faChevronDown, faChevronUp,
  faGlobe, faCircleCheck, faQuestion, faArrowRight, faInfinity,
  faHistory, faHeadphones,
  faFacebook, faInstagram, faTiktok,
)

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(console.error)
}

// Precarga el SDK de MercadoPago para que el formulario de pago abra sin demora
if (!document.getElementById('mp-sdk-script')) {
  const s = document.createElement('script')
  s.id  = 'mp-sdk-script'
  s.src = 'https://sdk.mercadopago.com/js/v2'
  s.async = true
  document.head.appendChild(s)
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.component('font-awesome-icon', FontAwesomeIcon)
app.mount('#app')
