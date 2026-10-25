import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ThemeToggle from '../../src/components/ThemeToggle.vue'

/**
 * Le module `theme.js` garde un état global : on le recharge avant chaque
 * test pour partir d'un état propre.
 */
const loadTheme = async () => {
    vi.resetModules()
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    return import('../../src/lib/theme')
}

/** Charge le module après avoir posé un thème memorized (simule un reload). */
const loadThemeWith = async (stored) => {
    const theme = await loadTheme()
    localStorage.setItem('revisions-enfants:theme', stored)
    return theme
}

/** Simule une préférence système (matchMedia n'existe pas dans jsdom par défaut). */
const mockPrefersDark = (dark) => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: dark,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        onchange: null,
        dispatchEvent: vi.fn(),
    }))
}

describe('lib/theme', () => {
    beforeEach(() => {
        delete window.matchMedia
    })

    it('applique le mode clair par défaut', async () => {
        const { initTheme, themeState } = await loadTheme()
        initTheme()
        expect(themeState.theme).toBe('light')
        expect(document.documentElement.dataset.theme).toBe('light')
    })

    it('suit la préférence du système quand l’utilisateur n’a pas choisi', async () => {
        mockPrefersDark(true)
        const { initTheme, themeState } = await loadTheme()
        initTheme()
        expect(themeState.theme).toBe('dark')
        expect(document.documentElement.dataset.theme).toBe('dark')
    })

    it('retient le thème choisi par l’utilisateur', async () => {
        const { initTheme, toggleTheme, themeState } = await loadTheme()
        initTheme()
        toggleTheme()
        expect(themeState.theme).toBe('dark')
        expect(localStorage.getItem('revisions-enfants:theme')).toBe('dark')
    })

    it('recharge le thème mémorisé au démarrage', async () => {
        const { initTheme, themeState } = await loadThemeWith('dark')
        initTheme()
        expect(themeState.theme).toBe('dark')
        expect(themeState.explicit).toBe(true)
    })

    it('bascule et mémorise le thème', async () => {
        const { initTheme, toggleTheme, themeState } = await loadTheme()
        initTheme()
        expect(toggleTheme()).toBe('dark')
        expect(document.documentElement.dataset.theme).toBe('dark')
        expect(toggleTheme()).toBe('light')
        expect(document.documentElement.dataset.theme).toBe('light')
        expect(localStorage.getItem('revisions-enfants:theme')).toBe('light')
    })

    it('met à jour la couleur de la barre du navigateur', async () => {
        const meta = document.createElement('meta')
        meta.setAttribute('name', 'theme-color')
        document.head.appendChild(meta)
        const { initTheme, toggleTheme } = await loadTheme()
        initTheme()
        expect(meta.getAttribute('content')).toBe('#6366f1')
        toggleTheme()
        expect(meta.getAttribute('content')).toBe('#12142b')
        meta.remove()
    })
})

describe('ThemeToggle', () => {
    beforeEach(() => {
        delete window.matchMedia
        localStorage.clear()
        document.documentElement.removeAttribute('data-theme')
    })

    it('affiche la lune en mode clair et le soleil en mode sombre', async () => {
        const wrapper = mount(ThemeToggle)
        const moon = wrapper.find('path').attributes('d')
        expect(moon).toContain('M21 12.79')
        expect(wrapper.attributes('aria-label')).toBe('Passer en mode sombre')

        await wrapper.find('button').trigger('click')
        const sun = wrapper.find('path').attributes('d')
        expect(sun).toContain('M12 2v2')
        expect(sun).not.toBe(moon)
        expect(wrapper.attributes('aria-label')).toBe('Passer en mode clair')
    })
})
