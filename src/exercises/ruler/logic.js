/**
 * Logique de la droite graduée : génération du scénario, tracé SVG
 * et consignes (fonctions pures, sans dépendance au DOM).
 */

import { formatNum } from '../../lib/format'
import { rnd } from '../../lib/random'

/** Formate une valeur de la droite (unité `u`, `d` décimales). */
export const formatRuler = (value, u, d) =>
    formatNum(value / u, value % u === 0 ? 0 : d)

/**
 * Crée un scénario de droite graduée.
 * `custom` : { d, u, s, N, h, a, big } pour un exercice personnalisé.
 * `lv` : niveau imposé ('cm1' | 'cm2') ; sinon tiré au hasard.
 */
export function createRuler(custom = null, lv = null) {
    const ruler = {
        u: 10, d: 1, s: 0, N: 5, h: 1, D: 0, a: 1, b: 0, K: 5,
        steps: [], i: 0, entry: '', done: false, log: [], msg: null, hint: false,
        lv: 'cm1', direct: false, custom: false,
    }

    ruler.lv = custom ? (custom.big ? 'cm2' : 'cm1') : (lv || (Math.random() < 0.5 ? 'cm1' : 'cm2'))

    if (custom) {
        ruler.d = custom.d
        ruler.u = custom.u
        ruler.s = custom.s
        ruler.N = custom.N
        ruler.h = custom.h
    } else if (ruler.lv === 'cm1') {
        // CM1 : uniquement des nombres entiers (les décimales sont réservées
        // au niveau CM2).
        ruler.d = 0
        ruler.u = 1
        ruler.h = [10, 50, 100, 250, 500, 1000, 5000, 10000][rnd(0, 7)]
        ruler.N = [2, 4, 5, 10][rnd(0, 3)]
        ruler.s = Math.random() < 0.3 ? 0 : rnd(1, 90) * (ruler.h >= 1000 ? 1000 : 10)
    } else if (Math.random() < 0.5) {
        // CM2 : nombres décimaux.
        ruler.d = rnd(1, 2)
        ruler.u = Math.pow(10, ruler.d)
        ruler.h = ruler.d === 1 ? [1, 5][rnd(0, 1)] : [1, 5, 25, 50][rnd(0, 3)]
        ruler.N = [2, 4, 5, 10][rnd(0, 3)]
        ruler.s = ruler.d === 1 ? rnd(12, 95) : rnd(100, 900)
    } else {
        ruler.d = 0
        ruler.u = 1
        ruler.h = [100, 250, 500, 1000, 2000, 5000, 10000, 20000, 100000][rnd(0, 8)]
        ruler.N = [2, 4, 5, 6, 10][rnd(0, 4)]
        const unit = ruler.h >= 1000 ? 1000 : 50
        ruler.s = Math.random() < 0.3 ? 0 : rnd(1, 40) * unit
    }

    // Les deux nombres affichés sont toujours aux extrémités de la droite
    // tracée, et la flèche est TOUJOURS sur un trait intérieur : le nombre à
    // trouver est donc dans l'intervalle entre les deux nombres donnés.
    // `b` (repère intermédiaire) reste à 0 : il est conservé pour le contrat
    // de l'état, mais plus aucun repère n'est placé au milieu de la droite.
    ruler.b = 0
    ruler.K = ruler.N
    ruler.a = rnd(1, ruler.N - 1)
    ruler.D = ruler.K * ruler.h

    if (custom) {
        ruler.b = 0
        ruler.K = ruler.N
        ruler.a = custom.a
        ruler.D = ruler.K * ruler.h
    }

    const steps = [{ k: 'N', a: ruler.K }, { k: 'D', a: ruler.D }, { k: 'h', a: ruler.h }]
    for (let i = 1; i <= ruler.a; i++) {
        steps.push({ k: 't', i, a: ruler.s + i * ruler.h })
    }

    ruler.direct = false
    ruler.custom = !!custom
    ruler.steps = steps
    ruler.i = 0
    ruler.entry = ''
    ruler.done = false
    ruler.log = []
    ruler.msg = null
    ruler.hint = false

    return ruler
}

/** Largeur du dessin de la droite (unités du viewBox). */
const VIEW_WIDTH = 620

/**
 * Largeur d'un cadre de nombre (police Fredoka 17 px, gras) : chiffre ≈ 11 px,
 * espace fine / virgule ≈ 5 px, plus une marge intérieure de 8 px de chaque côté.
 */
export const boxWidth = (text, fontSize = 17) =>
    Math.round([...String(text)].reduce((sum, char) => sum + (/\d|\?/.test(char) ? 11 : 5), 0) * fontSize / 17) + 16

/** Taille de police d'un cadre : réduite au-delà de 6 chiffres (cadres trop larges sinon). */
export const boxFontSize = (text) => (String(text).replace(/\D/g, '').length > 6 ? 14 : 17)

/** Trace SVG de la droite graduée. */
export function buildSvg(ruler) {
    if (!ruler.steps.length) return ''

    // La droite tracée couvre exactement l'intervalle entre les deux nombres
    // affichés : K intervalles, K + 1 traits, la flèche sur un trait intérieur.
    const K = ruler.K
    const x = (i) => 40 + i * (520 / K)
    const end = ruler.s + K * ruler.h
    const current = ruler.steps[ruler.i]
    const rf = (value) => formatRuler(value, ruler.u, ruler.d)

    let svg = '<line x1="30" y1="140" x2="570" y2="140" stroke="currentColor" stroke-width="3"/>'
    for (let i = 0; i <= K; i++) {
        const big = i === 0 || i === K
        svg += `<line x1="${x(i)}" y1="${big ? 122 : 128}" x2="${x(i)}" y2="${big ? 158 : 152}" stroke="currentColor" stroke-width="${big ? 4 : 3}"/>`
    }

    // Le cadre s'élargit avec le texte (« 1 000 000 » débordait d'un cadre fixe)
    // et reste dans le dessin : on le décale vers l'intérieur au besoin.
    const box = (cx, y, minW, text, highlighted) => {
        const size = boxFontSize(text)
        const w = Math.max(minW, boxWidth(text, size))
        const c = Math.min(Math.max(cx, w / 2 + 2), VIEW_WIDTH - w / 2 - 2)
        return `<rect x="${c - w / 2}" y="${y}" width="${w}" height="30" rx="3" fill="${highlighted ? '#fde68a' : 'none'}" stroke="currentColor" stroke-width="2"/>` +
            `<text x="${c}" y="${y + 21}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${highlighted ? '#92400e' : 'currentColor'}">${text}</text>`
    }

    svg += box(x(0), 70, 64, rf(ruler.s))
    svg += box(x(K), 70, 64, rf(end))

    for (const step of ruler.steps.slice(0, ruler.done ? undefined : ruler.i)) {
        if (step.k === 't' && step.i < ruler.a) {
            svg += `<text x="${x(step.i)}" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#059669">${rf(step.a)}</text>`
        }
    }

    const last = !ruler.done && (ruler.direct || (current.k === 't' && current.i === ruler.a))
    svg += `<line x1="${x(ruler.a)}" y1="56" x2="${x(ruler.a)}" y2="122" stroke="currentColor" stroke-width="4"/>`
    svg += `<polygon points="${x(ruler.a) - 7},114 ${x(ruler.a) + 7},114 ${x(ruler.a)},126" fill="currentColor"/>`
    svg += box(x(ruler.a), 22, 84, ruler.done ? rf(ruler.s + ruler.a * ruler.h) : (last && ruler.entry ? ruler.entry : '?'), last)

    if (!ruler.done && current.k === 't' && current.i < ruler.a) {
        svg += `<circle cx="${x(current.i)}" cy="140" r="10" fill="none" stroke="#f59e0b" stroke-width="3"/>`
    }

    return `<svg viewBox="0 0 ${VIEW_WIDTH} 180" class="w-full" font-family="Fredoka, sans-serif">${svg}</svg>`
}

/** Consigne correspondant à l'étape courante. */
export function buildInstruction(ruler) {
    if (!ruler.steps.length) return ''

    const start = ruler.s
    const end = ruler.s + ruler.K * ruler.h
    const current = ruler.steps[ruler.i]
    const rf = (value) => formatRuler(value, ruler.u, ruler.d)

    if (ruler.direct && !ruler.done) return 'Écris directement le nombre indiqué par la flèche. Si tu te trompes, on reprend la méthode pas à pas.'
    if (ruler.done) return `<b>Bravo !</b> La flèche indique <b>${rf(start + ruler.a * ruler.h)}</b>.`
    if (current.k === 'N') return `Compte les <b>intervalles</b> (les espaces) entre ${rf(start)} et ${rf(end)}. Attention : on compte les espaces, pas les traits (repères) !`
    if (current.k === 'D') return `Quelle est la distance entre les deux nombres ? Calcule <b>${rf(end)} − ${rf(start)}</b>.`
    if (current.k === 'h') return `Les ${ruler.K} intervalles sont égaux. Chacun vaut : <b>${rf(ruler.D)} ÷ ${ruler.K}</b>.`
    if (current.i === ruler.a) return `Tu y es ! Écris dans le cadre le nombre indiqué par la flèche (repère n°${current.i}).`
    return `Repère n°${current.i} : ajoute la valeur d'un intervalle au nombre du repère précédent, <b>${rf(current.a - ruler.h)} + ${rf(ruler.h)}</b>.`
}

/**
 * Message d'indice correspondant à l'étape courante.
 * L'indice donne une **méthode**, jamais la réponse : il ne doit contenir ni
 * le nombre d'intervalles (étape N), ni le résultat du calcul.
 */
export function buildHint(ruler) {
    const current = ruler.steps[ruler.i]
    const hints = {
        N: 'Compte les espaces (les intervalles) entre les deux nombres : avance d’un espace à la fois, du premier nombre jusqu’au dernier. Ne compte pas les traits !',
        D: 'Soustrais le plus petit nombre au plus grand, en alignant les virgules.',
        h: 'Partage la distance en parts égales : la valeur d’un intervalle, c’est la distance ÷ le nombre d’intervalles.',
        t: 'Ajoute la valeur d’un intervalle au nombre du repère précédent.',
    }
    return '' + hints[current.k]
}
