import { describe, it, expect, beforeEach, vi } from 'vitest'

/**
 * Le score est conservé d'une session à l'autre : il est écrit dans le
 * localStorage à chaque modification et relu au démarrage de l'application.
 */
const KEY = 'revisions-enfants:score'

const loadStore = async () => {
    vi.resetModules()
    return import('../../src/stores/app.js')
}

describe('store app — score', () => {
    beforeEach(() => {
        window.localStorage.clear()
        vi.resetModules()
    })

    it('repart de zéro si rien n’est enregistré', async () => {
        const { appState } = await loadStore()
        expect(appState.score).toBe(0)
    })

    it('relit le score enregistré dans le localStorage', async () => {
        window.localStorage.setItem(KEY, '30')
        const { appState } = await loadStore()
        expect(appState.score).toBe(30)
    })

    it('ignore une valeur illisible', async () => {
        window.localStorage.setItem(KEY, 'beaucoup')
        const { appState } = await loadStore()
        expect(appState.score).toBe(0)
    })

    it('enregistre le score après chaque gain de points', async () => {
        const { appState, addScore } = await loadStore()
        addScore(10)
        addScore(5)
        expect(appState.score).toBe(15)
        expect(window.localStorage.getItem(KEY)).toBe('15')
    })

    it('remet le score à zéro et l’enregistre', async () => {
        window.localStorage.setItem(KEY, '30')
        const { appState, resetScore } = await loadStore()
        resetScore()
        expect(appState.score).toBe(0)
        expect(window.localStorage.getItem(KEY)).toBe('0')
    })

    it('continue de fonctionner si le localStorage est indisponible', async () => {
        const getItem = vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
            throw new Error('bloqué')
        })
        const setItem = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
            throw new Error('bloqué')
        })
        const { appState, addScore } = await loadStore()
        expect(appState.score).toBe(0)
        addScore(10)
        expect(appState.score).toBe(10)
        getItem.mockRestore()
        setItem.mockRestore()
    })
})
