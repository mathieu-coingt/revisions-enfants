import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { checkForUpdate, fetchDeployedVersion, watchForUpdate } from '../../src/lib/update'
import { APP_VERSION } from '../../src/lib/version'

/** Réponse simulée du fichier `version.json` (version déployée). */
const serve = (version) =>
    vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ version }),
    })

describe("mise à jour de l'application", () => {
    beforeEach(() => {
        sessionStorage.clear()
    })

    it('ignore une version déployée inconnue (hors-ligne, fichier absent)', async () => {
        expect(await fetchDeployedVersion(vi.fn().mockRejectedValue(new Error('offline')))).toBeNull()
        expect(await fetchDeployedVersion(vi.fn().mockResolvedValue({ ok: false }))).toBeNull()
        expect(await fetchDeployedVersion(serve(null))).toBeNull()
    })

    it('lit la version déployée sur le serveur', async () => {
        expect(await fetchDeployedVersion(serve('9.9.9'))).toBe('9.9.9')
    })

    it('ne recharge pas quand la version déployée est la version exécutée', async () => {
        const reload = vi.fn()
        const result = await checkForUpdate({ reload, fetchImpl: serve(APP_VERSION) })
        expect(result).toBeNull()
        expect(reload).not.toHaveBeenCalled()
    })

    it('recharge quand le serveur sert une version plus récente', async () => {
        const reload = vi.fn()
        const result = await checkForUpdate({ reload, fetchImpl: serve('99.0.0') })
        expect(result).toBe('99.0.0')
        expect(reload).toHaveBeenCalledTimes(1)
    })

    it('ne boucle pas si la recharge n’a pas corrigé la version', async () => {
        const reload = vi.fn()
        const fetchImpl = serve('99.0.0')

        await checkForUpdate({ reload, fetchImpl })
        expect(reload).toHaveBeenCalledTimes(1)

        // Seconde tentative (même version déployée) : pas de nouvelle recharge.
        await checkForUpdate({ reload, fetchImpl })
        expect(reload).toHaveBeenCalledTimes(1)
    })
})

/** Rend le document visible ou caché (comme le fait le navigateur). */
const setVisibility = (state) =>
    Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })

/** Laisse les promesses en attente se résoudre. */
const tick = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('recontrôle au retour au premier plan', () => {
    let stop = null

    beforeEach(() => {
        sessionStorage.clear()
        setVisibility('visible')
    })

    afterEach(() => {
        if (stop) stop()
        stop = null
    })

    it('ne contrôle rien tant que l’utilisateur n’est pas sur l’accueil', async () => {
        const fetchImpl = serve('99.0.0')
        stop = watchForUpdate({ shouldCheck: () => false, fetchImpl, minInterval: 0 })

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()

        expect(fetchImpl).not.toHaveBeenCalled()
    })

    it('recharge l’application quand elle revient au premier plan sur l’accueil', async () => {
        const reload = vi.fn()
        const fetchImpl = serve('99.0.0')
        stop = watchForUpdate({ shouldCheck: () => true, reload, fetchImpl, minInterval: 0 })

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()

        expect(fetchImpl).toHaveBeenCalledTimes(1)
        expect(reload).toHaveBeenCalledTimes(1)
    })

    it('n’interrompt pas un exercice commencé pendant le contrôle', async () => {
        const reload = vi.fn()
        const fetchImpl = serve('99.0.0')
        // Premier appel : l’utilisateur est sur l’accueil ; second appel (après
        // le contrôle réseau) : il a lancé un exercice → pas de rechargement.
        let calls = 0
        stop = watchForUpdate({
            shouldCheck: () => {
                calls += 1
                return calls === 1
            },
            reload,
            fetchImpl,
            minInterval: 0,
        })

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()

        expect(reload).not.toHaveBeenCalled()
        expect(sessionStorage.getItem('revisions-enfants:reload-for')).toBeNull()
    })

    it('respecte un intervalle minimal entre deux contrôles', async () => {
        let time = 1_000
        const fetchImpl = serve(APP_VERSION)
        stop = watchForUpdate({
            shouldCheck: () => true,
            fetchImpl,
            minInterval: 60_000,
            now: () => time,
        })

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()
        expect(fetchImpl).not.toHaveBeenCalled()

        // Une minute plus tard, le contrôle a lieu.
        time += 60_000
        document.dispatchEvent(new Event('visibilitychange'))
        await tick()
        expect(fetchImpl).toHaveBeenCalledTimes(1)
    })

    it('ignore le retour au premier plan quand le document est caché', async () => {
        const fetchImpl = serve('99.0.0')
        stop = watchForUpdate({ shouldCheck: () => true, fetchImpl, minInterval: 0 })
        setVisibility('hidden')

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()

        expect(fetchImpl).not.toHaveBeenCalled()
    })

    it('cesse d’écouter quand on arrête la surveillance', async () => {
        const fetchImpl = serve('99.0.0')
        watchForUpdate({ shouldCheck: () => true, fetchImpl, minInterval: 0 })()

        document.dispatchEvent(new Event('visibilitychange'))
        await tick()

        expect(fetchImpl).not.toHaveBeenCalled()
    })
})
