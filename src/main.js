import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
  faUser, faGamepad, faLock, faEnvelope, faEye, faEyeSlash,
  faSignInAlt, faUserPlus, faBars, faTimes, faHome, faClock,
  faTag, faChartBar, faCog, faShoppingCart, faSignOutAlt,
  faCompactDisc, faToggleOn, faTrash, faToggleOff, faDesktop,
  faPlus, faHamburger, faBoxOpen, faWineBottle, faHeadset,
  faCashRegister, faFileAlt, faStopwatch,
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
  faFileAlt, faStopwatch,
  // landing
  faStar, faLocationDot, faPhone, faCheck, faTrophy, faShield,
  faRocket, faBolt, faMagnifyingGlass, faCalendarCheck, faUsers,
  faMedal, faPercent, faGift, faFire, faChevronDown, faChevronUp,
  faGlobe, faCircleCheck, faQuestion, faArrowRight, faInfinity,
  faHistory, faHeadphones,
  faFacebook, faInstagram, faTiktok,
)

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.component('font-awesome-icon', FontAwesomeIcon)
app.mount('#app')
