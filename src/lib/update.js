import { APP_VERSION } from './version'

/**
 * Mise à jour de l'application (PWA installée sur l'écran d'accueil).
 *
 * Une PWA peut être servie par le service worker : tant que la fenêtre reste
 * ouverte, c'est le **bundle en cache** qui s'exécute. Au lancement suivant,
 * le navigateur peut encore resservir l'ancienne coquille (cache du service
 * worker) et l'app afficherait l'ancienne version — c'est ce qui arriverait
 * avec le seul mécanisme « cache versionné » du service worker.
 *
 * On compare donc, **à chaque démarrage**, la version exécutée à la version
 * déployée sur le serveur (`version.json`, généré au build par le plugin
 * `app-version` de `vite.config.js`). Si elles diffèrent, l'app se
 * recharge : la navigation repasse par le service worker qui récupère le
 * nouveau `index.html` et les nouveaux assets (noms hachés).
 *
 * Le drapeau `sessionStorage` évite une boucle de rechargement infini
 * (si le serveur sert encore l'ancien HTML, on ne recharge qu'une fois).
 */

/** Clé du drapeau « déjà rechargé pour cette version ». */
const RELOAD_FLAG = 'revisions-enfants:reload-for'

/**
 * Version déployée sur le serveur, ou `null` si elle est inconnue
 * (hors-ligne, fichier absent, erreur réseau).
 */
export const fetchDeployedVersion = async (fetchImpl = fetch) => {
    try {
        const response = await fetchImpl('/version.json', { cache: 'no-store' })
        if (!response || !response.ok) return null
        const data = await response.json()
        return typeof data?.version === 'string' ? data.version : null
    } catch {
        return null
    }
}

/**
 * Recharge l'application si le serveur sert une version plus récente.
 *
 * Retourne la version déployée lorsqu'elle diffère de la version exécutée
 * (`null` sinon). Le rechargement est injectable (tests).
 */
export const checkForUpdate = async ({ reload = () => location.reload(), fetchImpl = fetch } = {}) => {
    const deployed = await fetchDeployedVersion(fetchImpl)
    if (!deployed || deployed === APP_VERSION) return null

    try {
        // Déjà rechargé pour cette version → on n'insiste pas (pas de boucle).
        if (sessionStorage.getItem(RELOAD_FLAG) === deployed) return deployed
        sessionStorage.setItem(RELOAD_FLAG, deployed)
    } catch {
        // `sessionStorage` indisponible : on reload quand même.
    }

    reload()
    return deployed
}
