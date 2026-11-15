/**
 * Barème des points : nombre de points gagnés quand un exercice est réussi.
 * Tous les exercices ont 3 niveaux : Facile / Moyen / Difficile.
 * - Barème par défaut (tables de multiplication) : 10 / 15 / 20
 * - « Mode personnalisé » (badge « Perso ») : 5 points
 *
 * Un exercice peut avoir son propre barème (`POINTS_BY_EXERCISE`) :
 * - additions, soustractions, droites graduées : 5 / 10 / 15
 * - divisions, multiplications : 10 / 15 / 20
 */
export const POINTS_BY_LEVEL = {
    perso: 5,
    facile: 10,
    moyen: 15,
    difficile: 20,
}

/** Barèmes propres à un exercice (clé = `appState.target`). */
export const POINTS_BY_EXERCISE = {
    add: { facile: 5, moyen: 10, difficile: 15 },
    subs: { facile: 5, moyen: 10, difficile: 15 },
    ruler: { facile: 5, moyen: 10, difficile: 15 },
    division: { facile: 10, moyen: 15, difficile: 20 },
    mul: { facile: 10, moyen: 15, difficile: 20 },
}

/**
 * Points gagnés pour un niveau donné ('facile' | 'moyen' | 'difficile' | 'perso').
 * `exercise` (optionnel) sélectionne le barème propre à l'exercice.
 */
export const pointsForLevel = (level, exercise) =>
    POINTS_BY_EXERCISE[exercise]?.[level] ?? POINTS_BY_LEVEL[level] ?? POINTS_BY_LEVEL.perso

/**
 * Texte affiché à l'enfant quand il vient de gagner des points.
 * (le trophée est une icône SVG ajoutée par le message qui l'utilise)
 */
export const pointsGain = (points) => `+${points} points !`
