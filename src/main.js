import { createApp } from 'vue'
import App from './App.vue'
import './styles/main.css'
import './styles/paper.css'
import { registerServiceWorker } from './lib/pwa'
import { initTheme } from './lib/theme'

// Thème clair/sombre : appliqué avant le montage (l'attribut `data-theme`
// est aussi posé par un script inline dans index.html, avant le premier rendu).
initTheme()

createApp(App).mount('#app')

registerServiceWorker()
