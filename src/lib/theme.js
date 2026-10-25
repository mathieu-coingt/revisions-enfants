import { reactive } from 'vue'

/**
 * Thème de l'application (clair / sombre).
 *
 * Principe : l'attribut `data-theme` posé sur `<html>` est la **source de
 * vérité** pour la feuille de style (`src/styles/main.css` ne teste plus
 * `prefers-color-scheme`). JS applique donc toujours une valeur explicite :
 *   - le choix de l'utilisateur s'il en a fait un (persisté en localStorage) ;
 *   - sinon la préférence du système, suivie en direct si elle change.
 *
 * Le même calcul est repris dans un script inline de `index.html` : il pose
 * `data-theme` avant le premier rendu (pas de « flash » clair en mode sombre).
 */

/** Clé de stockage du thème choisi par l'utilisateur. */
export const THEME_KEY = 'revisions-enfants:theme'

/** Thèmes possibles. */
export const THEMES = ['light', 'dark']

/** Couleur de la barre de l'adresse / de la fenêtre (meta theme-color). */
const THEME_COLOR = { light: '#6366f1', dark: '#12142b' }

/** État global du thème. */
export const themeState = reactive({
    /** 'light' | 'dark' — thème réellement appliqué à la page. */
    theme: 'light',
    /** true si l'utilisateur a choisi explicitement (sinon on suit le système). */
    explicit: false,
})

/** true si le système préfère le mode sombre (false si l'API est absente). */
const systemPrefersDark = () => {
    try {
        return typeof window !== 'undefined'
            && typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
        return false
    }
}

/** Thème mémorisé par l'utilisateur (null s'il n'a jamais choisi). */
const readStored = () => {
    try {
        const raw = window.localStorage.getItem(THEME_KEY)
        return THEMES.includes(raw) ? raw : null
    } catch {
        return null
    }
}

/** Mémorise le thème choisi par l'utilisateur. */
const writeStored = (theme) => {
    try {
        window.localStorage.setItem(THEME_KEY, theme)
    } catch {
        // stockage indisponible : le thème ne sera pas conservé d'une session à l'autre
    }
}

/** Applique un thème à la page (attribut `data-theme` sur `<html>`). */
const apply = (theme) => {
    themeState.theme = theme
    if (typeof document === 'undefined' || !document.documentElement) return
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLOR[theme] || THEME_COLOR.light)
}

/** Suit les changements de préférence du système (sans écraser un choix explicite). */
const watchSystem = () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => {
        if (!themeState.explicit) apply(event.matches ? 'dark' : 'light')
    }
    if (typeof query.addEventListener === 'function') query.addEventListener('change', onChange)
    else if (typeof query.addListener === 'function') query.addListener(onChange)
}

/**
 * Initialise le thème au démarrage : choix de l'utilisateur s'il existe,
 * sinon préférence du système (suivie en direct tant que l'utilisateur
 * n'a pas choisi).
 */
export const initTheme = () => {
    const stored = readStored()
    if (stored) {
        themeState.explicit = true
        apply(stored)
    } else {
        apply(systemPrefersDark() ? 'dark' : 'light')
        watchSystem()
    }
    return themeState.theme
}

/** Bascule entre clair et sombre (mémorisé pour les prochaines sessions). */
export const toggleTheme = () => {
    const next = themeState.theme === 'dark' ? 'light' : 'dark'
    themeState.explicit = true
    writeStored(next)
    apply(next)
    return next
}
