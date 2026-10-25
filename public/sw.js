/*
 * Service worker de l'application « Révisions ».
 *
 * Objectif : l'app doit rester utilisable **hors-ligne** (c'est le cas d'usage
 * sur une tablette, dans le train ou à la campagne).
 *
 * Stratégie :
 *   - à l'installation : mise en cache de la coquille applicative (index.html)
 *     + des assets du build courant (leurs noms sont hachés par Vite : on les
 *     extrait du HTML) ;
 *   - navigation (document) : réseau d'abord, cache en secours → HTML toujours
 *     à jour quand le réseau fonctionne, page servie depuis le cache sinon ;
 *   - ressources (assets Vite hachés) : cache d'abord + revalidation en
 *     arrière-plan → affichage instantané, fichiers vets au chargement suivant.
 *
 * Le nom du cache est **versionné** : `__APP_VERSION__` est remplacé par la
 * version de l'application au moment du build (plugin `app-version` de
 * `vite.config.js`). Chaque release a donc son propre cache, le précédent est
 * purgé à l'activation, et le fichier du service worker change → le
 * navigateur réinstalle le service worker. Sans cela, une PWA installée
 * pouvait continuer de servir la coquille (et les assets) de la release
 * précédente.
 *
 * `/version.json` (version déployée) n'est **jamais** mis en cache : c'est
 * lui qui permet à l'app de détecter une release et de se recharger.
 *
 * Pas de `skipWaiting()` : la nouvelle version du service worker ne prend
 * effet que lorsque l'application est entièrement fermée, ce qui évite qu'un
 * client charge un asset purgé entre-temps. (La mise à jour du **bundle**,
 * elle, est forcée par `src/lib/update.js`.)
 *
 * Les requêtes vers d'autres origines (Google Fonts) ne sont pas mises en cache.
 */

/** Préfixe commun à tous les caches de l'application. */
const CACHE_PREFIX = 'revisions-enfants-'

/** Version de l'application (injectée au build). */
const APP_VERSION = '__APP_VERSION__'

/** Nom du cache courant : **un cache par release**. */
const CACHE_NAME = `${CACHE_PREFIX}v${APP_VERSION}`

/** Ressources statiques à conserver (favicon, manifeste…). */
const STATIC_ASSETS = [
    '/',
    '/favicon.svg',
    '/favicon.ico',
    '/favicon-32.png',
    '/apple-touch-icon.png',
    '/icon-192.png',
    '/icon-512.png',
    '/site.webmanifest',
]

/**
 * Met en cache la coquille applicative : le HTML courant et les assets
 * qu'il référence (noms hachés par Vite, donc inconnus à l'avance).
 */
const precacheShell = async (cacheName) => {
    const cache = await caches.open(cacheName)
    const response = await fetch('/index.html', { cache: 'no-cache' })
    if (!response.ok) throw new Error('index.html indisponible')
    await cache.put('/index.html', response.clone())

    const html = await response.text()
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await cache.addAll([...new Set([...assets, ...STATIC_ASSETS])].filter((url) => url !== '/index.html'))
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        (async () => {
            try {
                await precacheShell(CACHE_NAME)
            } catch (err) {
                // Un shell incomplet ne doit pas empêcher l'installation.
                console.warn('Précache incomplet :', err)
            }
        })(),
    )
})

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const keys = await caches.keys()
            await Promise.all(
                keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)),
            )
            await self.clients.claim()
        })(),
    )
})

self.addEventListener('fetch', (event) => {
    const { request } = event
    if (request.method !== 'GET') return

    const url = new URL(request.url)
    if (url.origin !== self.location.origin) return

    // `version.json` (version déployée) : jamais mis en cache, il sert
    // précisément à savoir si l'app doit se recharger.
    if (url.pathname === '/version.json') return

    // Navigation : réseau d'abord, index.html en secours (mode hors-ligne).
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone()
                    caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy))
                    return response
                })
                // `ignoreVary` : le serveur peut répondre `Vary: Accept-Encoding`,
                // ce qui ferait échouer la correspondance du cache.
                .catch(() => caches.match('/index.html', { ignoreVary: true })),
        )
        return
    }

    // Ressources : cache d'abord, mise à jour silencieuse en arrière-plan.
    event.respondWith(
        caches.match(request, { ignoreVary: true }).then((cached) => {
            const fromNetwork = fetch(request)
                .then((response) => {
                    if (response && response.ok && response.type === 'basic') {
                        const copy = response.clone()
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
                    }
                    return response
                })
                .catch(() => cached)
            return cached || fromNetwork
        }),
    )
})
