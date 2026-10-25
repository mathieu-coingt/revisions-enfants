import { reactive } from 'vue'

/**
 * Déclencheur global des confettis (félicitations).
 *
 * Un simple compteur réactif suffit : chaque exercice appelle `fireConfetti()`
 * au moment de la réussite, le composant `ConfettiBurst` (monté une seule fois
 * dans `App.vue`) observe ce compteur et fait sauter les confettis.
 *
 * Ce mécanisme évite de dupliquer l'animation dans chaque vue et permet à
 * n'importe quel exercice de fêter la victoire.
 */
export const confettiState = reactive({
    /** Nombre de salves déclenchées depuis le chargement de l'app. */
    burst: 0,
})

/** Déclenche une salve de confettis. */
export const fireConfetti = () => {
    confettiState.burst += 1
}
