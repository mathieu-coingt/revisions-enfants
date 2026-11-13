/**
 * Enregistrement du service worker (PWA : installation sur l'écran d'accueil,
 * fonctionnement hors-ligne).
 *
 * Uniquement en production : en développement, le cache masquerait les
 * changements en cours. Sur iOS, l'installation se fait via
 * « Partager → Sur l'écran d'accueil » (le service worker n'est pas requis
 * pour l'installation, mais il l'est pour l'usage hors-ligne).
 *
 * `updateViaCache: 'none'` : le navigateur ne lit jamais `sw.js` dans son
 * cache HTTP. Et comme une PWA installée reste en arrière-plan (sans nouvelle
 * navigation), on redemande au navigateur de vérifier le service worker
 * **à chaque retour au premier plan** : la release hors-ligne suit ainsi la
 * release en ligne.
 */
export const SW_URL = '/sw.js'

export const SW_OPTIONS = { updateViaCache: 'none' }

export const registerServiceWorker = ({ enabled = import.meta.env.PROD } = {}) => {
    if (!enabled) return false
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
    if (!('serviceWorker' in navigator)) return false

    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register(SW_URL, SW_OPTIONS)
            .then((registration) => {
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState !== 'visible' || !navigator.onLine) return
                    registration?.update?.().catch(() => {})
                })
            })
            .catch((err) => {
                console.warn('Service worker non enregistré :', err)
            })
    })
    return true
}
