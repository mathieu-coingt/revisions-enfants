import { describe, it, expect } from 'vitest'
import { generateSteps, buildPaper, buildInstruction, gc, ORD } from '../../src/exercises/division/logic'

const digitsOf = (n) => String(n).split('').map(Number)

describe('generateSteps', () => {
    it('découpe 846 ÷ 4 en trois étapes', () => {
        const steps = generateSteps(digitsOf(846), 4)
        expect(steps).toHaveLength(3)
        expect(steps.map(s => s.w)).toEqual([8, 4, 6])
        expect(steps.map(s => s.q)).toEqual([2, 1, 1])
        expect(steps.map(s => s.p)).toEqual([8, 4, 4])
        expect(steps.map(s => s.r)).toEqual([0, 0, 2])
        expect(steps.map(s => s.last)).toEqual([false, false, true])
    })

    it('gère le diviseur à deux chiffres', () => {
        const steps = generateSteps(digitsOf(1234), 23)
        expect(steps.map(s => s.w)).toEqual([123, 84])
        expect(steps.map(s => s.q)).toEqual([5, 3])
        expect(steps.map(s => s.r)).toEqual([8, 15])
    })

    it('produit un chiffre de quotient nul quand la tranche est trop petite', () => {
        const steps = generateSteps(digitsOf(407), 4)
        expect(steps.map(s => s.q)).toEqual([1, 0, 1])
        expect(steps.map(s => s.w)).toEqual([4, 0, 7])
    })

    it('respecte toujours quotient × diviseur + reste = dividende', () => {
        const cases = [[846, 4], [407, 4], [156, 12], [1234, 23], [100, 3], [9999, 7], [5050, 25], [78, 7]]
        for (const [dividend, divisor] of cases) {
            const steps = generateSteps(digitsOf(dividend), divisor)
            const quotient = parseInt(steps.map(s => s.q).join(''), 10)
            const rest = steps[steps.length - 1].r
            expect(quotient * divisor + rest).toBe(dividend)
            expect(rest).toBeLessThan(divisor)
        }
    })
})

describe('buildPaper', () => {
    const state = { digits: digitsOf(846), steps: generateSteps(digitsOf(846), 4), si: 0, phase: 'q', done: false }

    it('dimensionne la feuille d’après le nombre de chiffres', () => {
        const paper = buildPaper(state)
        expect(paper.cols).toBe(4)
        expect(paper.rowsCount).toBe(4)
    })

    it('surligne la tranche courante sur la ligne du dividende', () => {
        const paper = buildPaper(state)
        const highlighted = paper.rows[0].items.filter(item => item.hl).map(item => item.text)
        expect(highlighted).toEqual([8])
    })

    it('retourne une feuille vide si aucun calcul n’est lancé', () => {
        const paper = buildPaper({ digits: [], steps: [], si: 0, phase: 'q', done: false })
        expect(paper.rows).toHaveLength(1)
        expect(paper.cols).toBe(1)
    })
})

describe('buildInstruction', () => {
    const base = { digits: digitsOf(846), steps: generateSteps(digitsOf(846), 4), divisor: 4, dividend: 846, si: 0, quotient: '' }

    it('adapte le texte à la phase', () => {
        expect(buildInstruction({ ...base, phase: 'q' })).toContain('La tranche est')
        expect(buildInstruction({ ...base, phase: 'p' })).toContain('Multiplie')
        expect(buildInstruction({ ...base, phase: 'r' })).toContain('Soustrais')
        expect(buildInstruction({ ...base, phase: 'b' })).toContain('Abaisse')
    })

    it('felicite et vérifie à la fin', () => {
        const text = buildInstruction({ ...base, phase: 'done', done: true, quotient: '211' })
        expect(text).toContain('Bravo')
        expect(text).toContain('211')
        expect(text).toContain('211 × 4 + 2 = 846')
    })

    it('retourne une consigne vide sans calcul', () => {
        expect(buildInstruction({ ...base, steps: [] })).toBe('')
    })
})

describe('helpers', () => {
    it('gc réserve la colonne 1 au signe', () => {
        expect(gc(0)).toBe(2)
        expect(gc(4)).toBe(6)
    })

    it('ORD ordonne les phases', () => {
        expect(ORD.q).toBeLessThan(ORD.p)
        expect(ORD.p).toBeLessThan(ORD.r)
        expect(ORD.r).toBeLessThan(ORD.b)
    })
})
