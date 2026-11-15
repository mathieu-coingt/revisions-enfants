/** Vues qui constituent un exercice en cours (tout sauf accueil / choix du niveau). */
export const EXERCISE_VIEWS = ['division', 'ruler', 'subs', 'add', 'mul', 'tables']

export const isInExercise = (view) => EXERCISE_VIEWS.includes(view)

/**
 * Demande confirmation avant un rechargement / une fermeture d'onglet
 * pendant un exercice (l'état vit en mémoire : un refresh le perdrait).
 * Retourne une fonction d'arrêt.
 */
export const guardExerciseLeave = (getView, target = window) => {
    const handler = (event) => {
        if (!isInExercise(getView())) return
        event.preventDefault()
        event.returnValue = ''
        return ''
    }
    target.addEventListener('beforeunload', handler)
    return () => target.removeEventListener('beforeunload', handler)
}
