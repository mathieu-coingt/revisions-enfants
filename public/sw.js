/*
 * Service worker de l'application « Révisions CM1 - CM2 ».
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
 * Le nom du cache est dérivé du **contenu de ce fichier** : il change donc
 * automatiquement à chaque modification du service worker (et le cache
 * précédent est purgé à l'activation). Pas de `skipWaiting()` : la nouvelle
 * version ne prend effet que lorsque l'application est entièrement fermée,
 * ce qui évite qu'un client charge un asset purgé entre-temps.
 *
 * Les requêtes vers d'autres origines (Google Fonts) ne sont pas mises en cache.
 */

/** Nom du cache courant : hash du contenu du service worker. */
const CACHE_PREFIX = 'revisions-enfants-'

const hashString = (str) => {
    let h = 0x811c9dc5
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i)
        h = Math.imul(h, 0x01000193)
    }
    return (h >>> 0).toString(36)
}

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

/** Calcule le nom du cache à partir du contenu de ce fichier. */
const currentCacheName = async () => {
    try {
        const response = await fetch('/sw.js', { cache: 'no-cache' })
        const source = await response.text()
        return `${CACHE_PREFIX}${hashString(source)}`
    } catch {
        return `${CACHE_PREFIX}fallback`
    }
}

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
            const cacheName = await currentCacheName()
            try {
                await precacheShell(cacheName)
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
            const cacheName = await currentCacheName()
            const keys = await caches.keys()
            await Promise.all(
                keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== cacheName).map((key) => caches.delete(key)),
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

    // Navigation : réseau d'abord, index.html en secours (mode hors-ligne).
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone()
                    caches.open(currentCacheName()).then((cache) => cache.put('/index.html', copy))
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
                        caches.open(currentCacheName()).then((cache) => cache.put(request, copy))
                    }
                    return response
                })
                .catch(() => cached)
            return cached || fromNetwork
        }),
    )
})
