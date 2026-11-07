/**
 * Barème des points : nombre de points gagnés quand un exercice est réussi.
 * - CM1 : 10 points
 * - CM2 : 15 points
 * - « Mon exercice » (badge « Perso ») : 5 points
 * - Jeu des tables de multiplication : Facile 10 / Moyen 15 / Difficile 20
 *
 * Un exercice peut avoir son propre barème (`POINTS_BY_EXERCISE`) : les
 * additions posées utilisent les mêmes noms de niveaux que les tables, mais
 * rapportent Facile 5 / Moyen 10 / Difficile 15.
 */
export const POINTS_BY_LEVEL = {
    cm1: 10,
    cm2: 15,
    perso: 5,
    facile: 10,
    moyen: 15,
    difficile: 20,
}

/** Barèmes propres à un exercice (clé = `appState.target`). */
export const POINTS_BY_EXERCISE = {
    add: { facile: 5, moyen: 10, difficile: 15 },
}

/**
 * Points gagnés pour un niveau donné ('cm1' | 'cm2' | 'perso' | 'facile'…).
 * `exercise` (optionnel) sélectionne le barème propre à l'exercice.
 */
export const pointsForLevel = (level, exercise) =>
    POINTS_BY_EXERCISE[exercise]?.[level] ?? POINTS_BY_LEVEL[level] ?? POINTS_BY_LEVEL.perso

/**
 * Texte affiché à l'enfant quand il vient de gagner des points.
 * (le trophée est une icône SVG ajoutée par le message qui l'utilise)
 */
export const pointsGain = (points) => `+${points} points !`
