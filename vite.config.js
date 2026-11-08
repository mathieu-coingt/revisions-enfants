import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
// Import JSON natif : attribut `type: 'json'` obligatoire et export par défaut
// uniquement (pas d'import nommé) → compatible `configLoader: 'native'`.
import pkg from './package.json' with { type: 'json' }

const { version } = pkg
const root = fileURLToPath(new URL('.', import.meta.url))

/**
 * Version de l'application, exposée au navigateur.
 *
 * Deux rôles :
 *   - `version.json` (racine) : permet à l'app de savoir, **à chaque
 *     démarrage**, quelle version est déployée sur le serveur. Si elle diffère
 *     de la version exécutée, l'app se recharge : une PWA installée sur
 *     l'écran d'accueil attrape ainsi les releases, même si le service worker
 *     sert encore l'ancienne coquille en cache ;
 *   - `sw.js` : le placeholder `__APP_VERSION__` est remplacé par la version
 *     → le **nom du cache du service worker est versionné** (un cache par
 *     release). Le fichier du service worker change donc à chaque release :
 *     le navigateur réinstalle le service worker et purge l'ancien précache.
 */
const appVersion = () => ({
    name: 'app-version',
    // En développement : `/version.json` est servi en mémoire (le plugin de
    // build ne s'exécute pas) → l'app compare bien sa version à celle du
    // serveur, sans jamais se recharger.
    configureServer(server) {
        server.middlewares.use('/version.json', (_req, res) => {
            res.setHeader('Content-Type', 'application/json')
            res.setHeader('Cache-Control', 'no-store')
            res.end(JSON.stringify({ version }))
        })
    },
    // Au build : on écrit `version.json` et on injecte la version dans le
    // service worker (qui vit dans `public/`, donc copié tel quel par Vite).
    closeBundle() {
        const dist = resolve(root, 'dist')
        if (!existsSync(dist)) return
        writeFileSync(resolve(dist, 'version.json'), `${JSON.stringify({ version })}\n`)

        const swPath = resolve(dist, 'sw.js')
        if (existsSync(swPath)) {
            const source = readFileSync(swPath, 'utf8')
            // `replaceAll` : le placeholder apparaît aussi dans les
            // commentaires du service worker.
            writeFileSync(swPath, source.replaceAll('__APP_VERSION__', version))
        }
    },
})

export default defineConfig({
    plugins: [vue(), tailwindcss(), appVersion()],
    server: {
        port: 8000,
        strictPort: true,
    },
})
