import { reactive } from 'vue'

/** Clé de stockage du score (survit au rechargement de la page). */
const SCORE_KEY = 'revisions-enfants:score'

/** Lit le score dans le localStorage (0 si absent ou illisible). */
const readScore = () => {
    try {
        const raw = window.localStorage.getItem(SCORE_KEY)
        const value = Number.parseInt(raw ?? '', 10)
        return Number.isFinite(value) && value > 0 ? value : 0
    } catch {
        // localStorage indisponible (navigation privée, cookies bloqués…)
        return 0
    }
}

/** Écrit le score dans le localStorage (silencieusement en cas d'échec). */
const writeScore = (score) => {
    try {
        window.localStorage.setItem(SCORE_KEY, String(score))
    } catch {
        // stockage indisponible : le score reste en mémoire pour la session
    }
}

/** État global de l'application (navigation entre écrans + score). */
export const appState = reactive({
    /** 'home' | 'modes' | 'division' | 'ruler' | 'subs' | 'add' | 'mul' | 'tables' */
    view: 'home',
    /** Exercice en attente du choix du niveau : 'division' | 'ruler' | 'subs' | 'add' | 'mul' | 'tables' */
    target: 'division',
    /** Score cumulé, conservé d'une session à l'autre. */
    score: readScore(),
})

export const goTo = (view) => { appState.view = view }

/** Ouvre l'écran « Choisis ton niveau » pour l'exercice demandé. */
export const openLevelChoice = (target) => {
    appState.target = target
    goTo('modes')
}

/** Ajoute des points au score et le sauvegarde. */
export const addScore = (points) => {
    appState.score += points
    writeScore(appState.score)
}

/** Remet le score à 0 et le sauvegarde. */
export const resetScore = () => {
    appState.score = 0
    writeScore(appState.score)
}
