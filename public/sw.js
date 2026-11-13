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
 * `vite.config.js`). Chaque release a donc son propre cache et le fichier du
 * service worker change → le navigateur installe le nouveau service worker.
 *
 * **Activation immédiate** (`skipWaiting()` + `clients.claim()`) : une PWA
 * installée sur un téléphone ou une tablette n'est presque jamais
 * « entièrement fermée » (elle reste en arrière-plan). Sans activation
 * immédiate, le nouveau service worker restait indéfiniment « en attente »
 * et l'**ancien** continuait de servir son cache hors-ligne : en ligne on
 * voyait la dernière version (HTML réseau), hors-ligne une version périmée
 * (bug de la v1.7.0 : la 1.5.4 réapparaissait hors-ligne). L'app est un
 * bundle unique (aucun `import()` dynamique) : aucun risque qu'une page
 * ouverte réclame un morceau purgé.
 *
 * Le précache est **obligatoire** : s'il échoue (réseau coupé pendant
 * l'installation), l'installation échoue et l'ancien service worker — avec
 * un cache complet — reste en place. Sinon l'activation purgerait le seul
 * cache utilisable hors-ligne.
 *
 * Le cache est toujours lu **par son nom** (`CACHE_NAME`), jamais via
 * `caches.match()` global, qui parcourt tous les caches de l'origine (le plus
 * ancien d'abord) et pouvait resservir une coquille périmée.
 *
 * `/version.json` (version déployée) n'est **jamais** mis en cache : c'est
 * lui qui permet à l'app de détecter une release et de se recharger.
 *
 * Les requêtes vers d'autres origines (Google Fonts) ne sont pas mises en cache.
 */

/** Préfixe commun à tous les caches de l'application. */
const CACHE_PREFIX = 'revisions-enfants-'

/** Version de l'application (injectée au build). */
const APP_VERSION = '__APP_VERSION__'

/** Nom du cache courant : **un cache par release**. */
const CACHE_NAME = `${CACHE_PREFIX}v${APP_VERSION}`

/** Clé de la coquille applicative dans le cache. */
const SHELL_KEY = '/index.html'

/** Ressources statiques à conserver (favicon, manifeste…). */
const STATIC_ASSETS = [
    '/favicon.svg',
    '/favicon.ico',
    '/favicon-32.png',
    '/apple-touch-icon.png',
    '/icon-192.png',
    '/icon-512.png',
    '/site.webmanifest',
]

/** `ignoreVary` : le serveur répond `Vary: Accept-Encoding`, ce qui ferait échouer la correspondance. */
const MATCH_OPTIONS = { ignoreVary: true }

/**
 * Met en cache la coquille applicative : le HTML courant et les assets
 * qu'il référence (noms hachés par Vite, donc inconnus à l'avance).
 * Rejette si un fichier manque (l'installation échoue alors).
 */
const precacheShell = async (cacheName) => {
    const cache = await caches.open(cacheName)
    const response = await fetch(SHELL_KEY, { cache: 'no-cache' })
    if (!response.ok) throw new Error('index.html indisponible')

    const html = await response.clone().text()
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await cache.addAll([...new Set([...assets, ...STATIC_ASSETS])])
    // La coquille en dernier : jamais de HTML en cache sans ses assets.
    await cache.put(SHELL_KEY, response)
}

self.addEventListener('install', (event) => {
    event.waitUntil(precacheShell(CACHE_NAME).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            // Tous les autres caches de l'origine sont périmés (y compris
            // d'éventuels caches parasites des anciennes versions).
            const keys = await caches.keys()
            await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
            await self.clients.claim()
        })(),
    )
})

/** Lit une entrée dans le cache **de cette version**. */
const fromCache = async (request) => {
    const cache = await caches.open(CACHE_NAME)
    return cache.match(request, MATCH_OPTIONS)
}

/** Écrit une réponse dans le cache de cette version. */
const toCache = async (key, response) => {
    const cache = await caches.open(CACHE_NAME)
    await cache.put(key, response)
}

self.addEventListener('fetch', (event) => {
    const { request } = event
    if (request.method !== 'GET') return

    const url = new URL(request.url)
    if (url.origin !== self.location.origin) return

    // `version.json` (version déployée) : jamais mis en cache, il sert
    // précisément à savoir si l'app doit se recharger.
    if (url.pathname === '/version.json') return

    // Navigation : réseau d'abord, coquille en secours (mode hors-ligne).
    if (request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const response = await fetch(request)
                    if (response.ok && response.type === 'basic' && !response.redirected) {
                        // `waitUntil` : sans lui, le navigateur (iOS) peut
                        // arrêter le service worker avant la fin de l'écriture.
                        event.waitUntil(toCache(SHELL_KEY, response.clone()))
                    }
                    return response
                } catch (err) {
                    const cached = await fromCache(SHELL_KEY)
                    if (cached) return cached
                    throw err
                }
            })(),
        )
        return
    }

    // Ressources : cache d'abord, mise à jour silencieuse en arrière-plan.
    event.respondWith(
        (async () => {
            const cached = await fromCache(request)
            const fromNetwork = fetch(request).then((response) => {
                if (response && response.ok && response.type === 'basic') {
                    return toCache(request, response.clone()).then(() => response)
                }
                return response
            })
            if (cached) {
                event.waitUntil(fromNetwork.catch(() => {}))
                return cached
            }
            return fromNetwork
        })(),
    )
})
