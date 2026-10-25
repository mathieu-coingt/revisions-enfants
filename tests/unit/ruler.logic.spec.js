import { describe, it, expect } from 'vitest'
import { createRuler, buildSvg, buildInstruction, buildHint, formatRuler } from '../../src/exercises/ruler/logic'

/** Scénario déterministe : 9,4 → 10,4 avec 10 intervalles, flèche sur le trait n°4. */
const CUSTOM = { d: 1, u: 10, s: 94, N: 10, h: 1, a: 4, big: false }

describe('createRuler', () => {
    it('reproduit fidèlement un scénario personnalisé', () => {
        const ruler = createRuler(CUSTOM)
        expect(ruler.d).toBe(1)
        expect(ruler.u).toBe(10)
        expect(ruler.s).toBe(94)
        expect(ruler.N).toBe(10)
        expect(ruler.h).toBe(1)
        expect(ruler.a).toBe(4)
        expect(ruler.D).toBe(10)
        expect(ruler.b).toBe(0)
    })

    it('enchaîne les étapes compte → distance → intervalle → graduations', () => {
        const ruler = createRuler(CUSTOM)
        expect(ruler.steps.map(s => s.k)).toEqual(['N', 'D', 'h', 't', 't', 't', 't'])
        expect(ruler.steps[0].a).toBe(10)
        expect(ruler.steps[1].a).toBe(10)
        expect(ruler.steps[2].a).toBe(1)
        expect(ruler.steps.slice(3).map(s => s.a)).toEqual([95, 96, 97, 98])
    })

    it('génère un scénario cohérent en mode aléatoire', () => {
        for (let i = 0; i < 20; i++) {
            const ruler = createRuler()
            expect(ruler.N).toBeGreaterThanOrEqual(2)
            expect(ruler.a).toBeGreaterThanOrEqual(1)
            expect(ruler.a).toBeLessThanOrEqual(ruler.N)
            expect(ruler.D).toBe(ruler.K * ruler.h)
        }
    })

    it('place toujours la flèche entre les deux nombres affichés', () => {
        for (let i = 0; i < 100; i++) {
            const ruler = createRuler()
            const start = ruler.s
            const end = ruler.s + ruler.K * ruler.h
            const target = ruler.s + ruler.a * ruler.h
            expect(ruler.a).toBeGreaterThanOrEqual(1)
            expect(ruler.a).toBeLessThan(ruler.K)
            expect(target).toBeGreaterThan(start)
            expect(target).toBeLessThan(end)
        }
    })

    it('n’utilise jamais de décimales en CM1', () => {
        for (let i = 0; i < 200; i++) {
            const ruler = createRuler(null, 'cm1')
            expect(ruler.d).toBe(0)
            expect(ruler.u).toBe(1)
            // un pas entier : les graduations restent des nombres entiers
            expect(Number.isInteger(ruler.h)).toBe(true)
            expect(Number.isInteger(ruler.s)).toBe(true)
            expect(formatRuler(ruler.s, ruler.u, ruler.d)).not.toContain(',')
        }
    })

    it('propose des décimales en CM2', () => {
        let decimals = 0
        for (let i = 0; i < 200; i++) {
            const ruler = createRuler(null, 'cm2')
            if (ruler.d > 0) decimals++
        }
        expect(decimals).toBeGreaterThan(0)
    })
})

describe('formatRuler', () => {
    it('formate à la française', () => {
        expect(formatRuler(95, 10, 1)).toBe('9,5')
        expect(formatRuler(100, 10, 1)).toBe('10')
        expect(formatRuler(1234, 1, 0)).toBe('1 234')
    })
})

describe('buildSvg', () => {
    it('produit un SVG complet', () => {
        const svg = buildSvg(createRuler(CUSTOM))
        expect(svg).toContain('<svg')
        expect(svg).toContain('viewBox="0 0 620 180"')
        expect(svg).toContain('</svg>')
    })

    it('renvoie une chaîne vide sans scénario', () => {
        expect(buildSvg({ steps: [] })).toBe('')
    })

    it('trace les deux nombres aux extrémités et la flèche entre eux', () => {
        for (let i = 0; i < 30; i++) {
            const ruler = createRuler()
            const svg = buildSvg(ruler)
            const x = (index) => 40 + index * (520 / ruler.K)
            // les deux nombres affichés : un rectangle centré sur x(0) et x(K)
            expect(svg).toContain(`<rect x="${x(0) - 32}" y="70"`)
            expect(svg).toContain(`<rect x="${x(ruler.K) - 32}" y="70"`)
            // la flèche : un trait vertical centré sur x(a), entre les deux
            expect(svg).toContain(`<line x1="${x(ruler.a)}" y1="56"`)
            expect(x(ruler.a)).toBeGreaterThan(x(0))
            expect(x(ruler.a)).toBeLessThan(x(ruler.K))
        }
    })
})

describe('buildInstruction / buildHint', () => {
    it('guide l’étape courante', () => {
        const ruler = createRuler(CUSTOM)
        expect(buildInstruction(ruler)).toContain('intervalles')
        ruler.i = 1
        expect(buildInstruction(ruler)).toContain('distance')
        ruler.i = 3
        expect(buildInstruction(ruler)).toContain('Repère n°')
    })

    it('propose un indice pour chaque type d’étape', () => {
        const ruler = createRuler(CUSTOM)
        for (const step of ruler.steps) {
            ruler.i = ruler.steps.indexOf(step)
            expect(buildHint(ruler).length).toBeGreaterThan(0)
        }
    })

    it('parle d’intervalles (espaces) et jamais de traits à compter', () => {
        const ruler = createRuler(CUSTOM)
        ruler.i = 0 // étape « compte les intervalles »
        expect(buildInstruction(ruler)).toContain('espaces')
        expect(buildHint(ruler)).toContain('espaces')
        expect(buildHint(ruler)).not.toContain('premier trait')
    })

    it('ne donne jamais la réponse dans l’indice', () => {
        const ruler = createRuler(CUSTOM)
        for (const index of [0, 1, 2]) {
            ruler.i = index
            // aucun nombre dans l'indice : ni le nombre d'intervalles,
            // ni la distance, ni la valeur d'un intervalle
            expect(buildHint(ruler)).not.toMatch(/\d/)
        }
    })
})
