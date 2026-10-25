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
 * (`null` sinon). Le rechargement est injectable (tests). La version déjà
 * connue peut être fournie (`deployed`) pour éviter un second appel réseau.
 */
export const checkForUpdate = async ({ deployed, reload = () => location.reload(), fetchImpl = fetch } = {}) => {
    const version = deployed ?? await fetchDeployedVersion(fetchImpl)
    if (!version || version === APP_VERSION) return null

    try {
        // Déjà rechargé pour cette version → on n'insiste pas (pas de boucle).
        if (sessionStorage.getItem(RELOAD_FLAG) === version) return version
        sessionStorage.setItem(RELOAD_FLAG, version)
    } catch {
        // `sessionStorage` indisponible : on reload quand même.
    }

    reload()
    return version
}

/** Intervalle minimal entre deux contrôles automatiques (en ms). */
const MIN_CHECK_INTERVAL = 60_000

/**
 * Recontrôle la version **au retour au premier plan** de l'application.
 *
 * Une PWA installée reste souvent ouverte en arrière-plan : le contrôle fait
 * uniquement au démarrage ne voit donc pas les releases publiées pendant ce
 * temps. On réécoute donc l'événement `visibilitychange` : quand l'app
 * redevient visible, on compare à nouveau la version déployée.
 *
 * **Conditionné à l'accueil** (`shouldCheck`) : un rechargement en plein
 * exercice ferait perdre la saisie en cours (l'état des exercices vit en
 * mémoire). On ne recharge donc que si l'utilisateur est sur l'accueil —
 * y compris s'il y était au début du contrôle et qu'il est parti entre-temps.
 *
 * @param {object} options
 * @param {() => boolean} options.shouldCheck  `true` si le rechargement est sans risque
 * @param {() => void} options.reload           rechargement (injectable, tests)
 * @param {typeof fetch} options.fetchImpl
 * @param {number} options.minInterval          ms minimum entre deux contrôles
 * @param {() => number} options.now             horloge (injectable, tests)
 * @returns {() => void} fonction d'arrêt de l'écoute
 */
export const watchForUpdate = ({
    shouldCheck = () => false,
    reload = () => location.reload(),
    fetchImpl = fetch,
    minInterval = MIN_CHECK_INTERVAL,
    now = () => Date.now(),
} = {}) => {
    if (typeof document === 'undefined') return () => {}

    // Le contrôle de démarrage vient d'avoir lieu : on n'enchaîne pas
    // immédiatement un second appel réseau.
    let lastCheck = now()

    const onVisible = async () => {
        if (document.visibilityState !== 'visible') return
        if (!shouldCheck()) return

        const stamp = now()
        if (stamp - lastCheck < minInterval) return
        lastCheck = stamp

        const deployed = await fetchDeployedVersion(fetchImpl)
        if (!deployed || deployed === APP_VERSION) return

        // L'utilisateur a pu quitter l'accueil pendant le contrôle : on ne
        // recharge que s'il est toujours sur l'accueil (jamais en cours d'exercice).
        if (!shouldCheck()) return

        await checkForUpdate({ deployed, reload, fetchImpl })
    }

    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
}
