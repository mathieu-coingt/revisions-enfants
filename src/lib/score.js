/**
 * Barème des points : nombre de points gagnés quand un exercice est réussi.
 * - CM1 : 10 points
 * - CM2 : 15 points
 * - « Mon exercice » (badge « Perso ») : 5 points
 * - Jeu des tables de multiplication : Facile 10 / Moyen 15 / Difficile 20
 */
export const POINTS_BY_LEVEL = {
    cm1: 10,
    cm2: 15,
    perso: 5,
    facile: 10,
    moyen: 15,
    difficile: 20,
}

/** Points gagnés pour un niveau donné ('cm1' | 'cm2' | 'perso'). */
export const pointsForLevel = (level) => POINTS_BY_LEVEL[level] ?? POINTS_BY_LEVEL.perso

/**
 * Texte affiché à l'enfant quand il vient de gagner des points.
 * (le trophée est une icône SVG ajoutée par le message qui l'utilise)
 */
export const pointsGain = (points) => `+${points} points !`
