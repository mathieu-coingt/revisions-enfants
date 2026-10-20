import { createApp } from 'vue'
import App from './App.vue'
import './styles/main.css'
import './styles/paper.css'
import { registerServiceWorker } from './lib/pwa'

createApp(App).mount('#app')

registerServiceWorker()
