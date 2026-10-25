import { createApp } from 'vue'
import App from './App.vue'
import './styles/main.css'
import './styles/paper.css'
import { registerServiceWorker } from './lib/pwa'
import { initTheme } from './lib/theme'
import { checkForUpdate } from './lib/update'

// Thème clair/sombre : appliqué avant le montage (l'attribut `data-theme`
// est aussi posé par un script inline dans index.html, avant le premier rendu).
initTheme()

createApp(App).mount('#app')

registerServiceWorker()

// Version déployée vs version exécutée : si le serveur sert une release plus
// récente, l'app se recharge (une PWA installée peut encore tourner sur le
// bundle en cache du service worker).
checkForUpdate()
