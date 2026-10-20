/**
 * Enregistrement du service worker (PWA : installation sur l'écran d'accueil,
 * fonctionnement hors-ligne).
 *
 * Uniquement en production : en développement, le cache masquerait les
 * changements en cours. Sur iOS, l'installation se fait via
 * « Partager → Sur l'écran d'accueil » (le service worker n'est pas requis
 * pour l'installation, mais il l'est pour l'usage hors-ligne).
 */
export const SW_URL = '/sw.js'

export const registerServiceWorker = ({ enabled = import.meta.env.PROD } = {}) => {
    if (!enabled) return false
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
    if (!('serviceWorker' in navigator)) return false

    window.addEventListener('load', () => {
        navigator.serviceWorker.register(SW_URL).catch((err) => {
            console.warn('Service worker non enregistré :', err)
        })
    })
    return true
}
