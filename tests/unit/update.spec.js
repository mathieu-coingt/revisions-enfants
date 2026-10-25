import { describe, it, expect, vi, beforeEach } from 'vitest'
import { checkForUpdate, fetchDeployedVersion } from '../../src/lib/update'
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
