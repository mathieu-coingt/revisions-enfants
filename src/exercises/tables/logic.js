/**
 * Logique pure de l'exercice « tables de multiplication » (jeu chronométré).
 *
 * Aucun DOM, aucun état mutable : tout est calculable et testable.
 */
import { rnd } from '../../lib/random'

/** Tables de multiplication disponibles (de 2 à 10). */
export const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10]

/**
 * Tables proposées dans l'écran de préparation (« une seule table »).
 * La table de 10 est volontairement exclue : elle est trop simple.
 * Elle reste disponible dans le jeu « Toutes les tables ».
 */
export const SELECTABLE_TABLES = [2, 3, 4, 5, 6, 7, 8, 9]

/**
 * Niveaux du jeu : la durée de la partie ET les points du barème global.
 * - Facile   : 120 s → 10 points
 * - Moyen    :  90 s → 15 points
 * - Difficile:  60 s → 20 points
 */
export const LEVELS = {
    facile: { id: 'facile', label: 'Facile', duration: 120, points: 10, hint: '2 minutes' },
    moyen: { id: 'moyen', label: 'Moyen', duration: 90, points: 15, hint: '1 min 30' },
    difficile: { id: 'difficile', label: 'Difficile', duration: 60, points: 20, hint: '1 minute' },
}

/** Objectif de points à atteindre pendant la partie. */
export const GOAL = 100

/** Points gagnés par bonne réponse. */
export const GOOD = 10

/** Points perdus par mauvaise réponse (le total ne descend jamais sous 0). */
export const BAD = -5

/** Points perdus quand l'enfant passe une multiplication (au lieu de répondre). */
export const PASS_PENALTY = -2

/** Délai (ms) avant de passer à la multiplication suivante après une bonne réponse. */
export const AUTO_ADVANCE_MS = 1000

/** Durée de la partie (en secondes) pour un niveau. */
export const durationFor = (level) => LEVELS[level]?.duration ?? LEVELS.facile.duration

/** Points du barème global gagnés si la partie est réussie. */
export const pointsFor = (level) => LEVELS[level]?.points ?? LEVELS.facile.points

/**
 * Tire une multiplication.
 *
 * - `selection.mode = 'all'` : table tirée au hasard dans 2..10.
 * - `selection.mode = 'one'` : la table choisie par l'enfant.
 *
 * Le multiplicateur est tiré dans 2..10 : la table de N est la table
 * **classique** N × 2 … N × 10. Le ×1 n'est **jamais** proposé (trop
 * trivial et sans intérêt : l'enfant connaît la table par heart).
 *
 * La même multiplication n'est jamais proposée deux fois de suite : si le
 * tirage tombe sur la question précédente, on retire au hasard.
 */
export function pickQuestion(selection = { mode: 'all', table: null }, previous = null) {
    // « Toutes les tables » : la table est tirée au hasard dans 2..10 (la
    // table de 10 y est présente, même si elle n'est pas proposé à part).
    // « Une seule table » : la table retenue par l'enfant (2..9).
    const table = selection.mode === 'one' && selection.table ? selection.table : rnd(2, 10)
    // Le multiplicateur va de 2 à 10 pour TOUTE table : la table de 3
    // couvre 3 × 2 … 3 × 10 (le ×1 n'est jamais proposé).
    let b = rnd(2, 10)
    let guard = 0
    while (previous && previous.a === table && previous.b === b && guard < 30) {
        b = rnd(2, 10)
        guard++
    }
    return { a: table, b, product: table * b, key: `${table}x${b}` }
}

/** Applique un gain/perte au score de la partie (jamais négatif). */
export const applyDelta = (score, delta) => Math.max(0, score + delta)

/** Score de la partie après une réponse (jamais négatif). */
export const scoreAfter = (score, correct) => applyDelta(score, correct ? GOOD : BAD)

/** Durée affichée au chrono : '1:05'. */
export function formatTime(seconds) {
    const s = Math.max(0, Math.round(seconds))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* ---------------------------------------------------------------------------
   Journal des multiplications
   ---------------------------------------------------------------------------
   Une multiplication est journalisée avec la **liste ordonnée de ses
   saisies** : `{ value, status }` où `status` vaut :

   - `correct` : la bonne réponse (succès) ;
   - `wrong`   : une erreur (l'enfant est invité à réessayer) ;
   - `skipped` : la multiplication a été passée.

   Une ligne se termine **toujours** par un succès ou un passage : il n'existe
   pas de ligne qui se termine « en erreur ».
   --------------------------------------------------------------------------- */

/** Statut final d'une ligne du récapitulatif : le statut de sa dernière saisie. */
export function rowStatus(row) {
    const attempts = row?.attempts ?? []
    return attempts.length ? attempts[attempts.length - 1].status : 'skipped'
}

/** La multiplication a-t-elle donné lieu à au moins une erreur ? */
export function hasError(row) {
    return (row?.attempts ?? []).some((a) => a.status === 'wrong')
}

/** La multiplication a-t-elle été réussie du premier coup (aucune erreur) ? */
export function isFirstTry(row) {
    return rowStatus(row) === 'correct' && !hasError(row)
}

/**
 * Statistiques d'une partie à partir du journal des multiplications.
 * `success` = l'objectif de points a été atteint.
 */
export function summarize(results = [], runScore = 0) {
    const correct = results.filter((r) => rowStatus(r) === 'correct').length
    const skipped = results.filter((r) => rowStatus(r) === 'skipped').length
    const firstTry = results.filter((r) => isFirstTry(r)).length
    const errors = results.reduce(
        (total, r) => total + (r.attempts ?? []).filter((a) => a.status === 'wrong').length,
        0,
    )
    return {
        total: results.length,
        correct,
        skipped,
        firstTry,
        errors,
        runScore,
        success: runScore >= GOAL,
    }
}
