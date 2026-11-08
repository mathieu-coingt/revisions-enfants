import { createApp } from 'vue'
import App from './App.vue'
import './styles/main.css'
import './styles/paper.css'
import { registerServiceWorker } from './lib/pwa'
import { initTheme } from './lib/theme'
import { checkForUpdate, watchForUpdate } from './lib/update'
import { appState } from './stores/app'
import { guardExerciseLeave } from './lib/leaveGuard'

// Thème clair/sombre : appliqué avant le montage (l'attribut `data-theme`
// est aussi posé par un script inline dans index.html, avant le premier rendu).
initTheme()

createApp(App).mount('#app')

registerServiceWorker()

// Version déployée vs version exécutée : si le serveur sert une release plus
// récente, l'app se recharge (une PWA installée peut encore tourner sur le
// bundle en cache du service worker).
checkForUpdate()

// Recontrôle au retour au premier plan : une PWA installée reste souvent
// ouverte en arrière-plan, le contrôle de démarrage ne voit donc pas les
// releases publiées pendant ce temps. **Uniquement sur l'accueil** : en plein
// exercice, un rechargement ferait perdre la saisie en cours.
watchForUpdate({ shouldCheck: () => appState.view === 'home' })

// Un refresh (ou la fermeture de l'onglet) en plein exercice demande confirmation.
guardExerciseLeave(() => appState.view)
