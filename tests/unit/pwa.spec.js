import { describe, it, expect, vi, afterEach } from 'vitest'
import { registerServiceWorker, SW_URL } from '../../src/lib/pwa'

/** Simule un navigateur compatible avec les service workers. */
const mockServiceWorker = () => {
    const register = vi.fn().mockResolvedValue({})
    Object.defineProperty(navigator, 'serviceWorker', {
        value: { register },
        configurable: true,
    })
    return register
}

/**
 * Intercepte l'écouteur « load » pour le déclencher à la main :
 * évite de polluer la fenêtre globale (qui est partagée entre les tests).
 */
const captureLoadHandler = () => {
    const handlers = []
    vi.spyOn(window, 'addEventListener').mockImplementation((type, handler) => {
        if (type === 'load') handlers.push(handler)
    })
    return {
        trigger: () => handlers.forEach((h) => h()),
        count: () => handlers.length,
    }
}

describe('registerServiceWorker', () => {
    afterEach(() => {
        // @ts-ignore — nettoyage du mock
        delete navigator.serviceWorker
        vi.restoreAllMocks()
    })

    it('enregistre /sw.js au chargement de la page', () => {
        const register = mockServiceWorker()
        const load = captureLoadHandler()

        const started = registerServiceWorker({ enabled: true })
        expect(started).toBe(true)
        expect(load.count()).toBe(1)

        load.trigger()
        expect(register).toHaveBeenCalledWith(SW_URL, { updateViaCache: 'none' })
    })

    it('revérifie le service worker au retour au premier plan', async () => {
        const update = vi.fn().mockResolvedValue(undefined)
        const register = vi.fn().mockResolvedValue({ update })
        Object.defineProperty(navigator, 'serviceWorker', { value: { register }, configurable: true })
        const load = captureLoadHandler()
        const docListeners = []
        vi.spyOn(document, 'addEventListener').mockImplementation((type, handler) => {
            if (type === 'visibilitychange') docListeners.push(handler)
        })

        registerServiceWorker({ enabled: true })
        load.trigger()
        await Promise.resolve()
        await Promise.resolve()

        expect(docListeners).toHaveLength(1)
        docListeners[0]()
        expect(update).toHaveBeenCalledTimes(1)
    })

    it('ne fait rien si les service workers ne sont pas supportés', () => {
        expect(registerServiceWorker({ enabled: true })).toBe(false)
    })

    it('ne fait rien hors production (développement)', () => {
        const register = mockServiceWorker()
        const load = captureLoadHandler()

        expect(registerServiceWorker({ enabled: false })).toBe(false)
        expect(load.count()).toBe(0)

        load.trigger()
        expect(register).not.toHaveBeenCalled()
    })
})
