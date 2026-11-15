import { describe, it, expect } from 'vitest'
import {
    asksCarry,
    buildColumns,
    buildInstruction,
    buildPaper,
    carriesCount,
    columnExpression,
} from '../../src/exercises/addition/logic'

const stateFor = (a, b, extra = {}) => {
    const nums = Array.isArray(b) ? [a, ...b] : [a, b]
    const cols = buildColumns(nums)
    return { nums, cols, L: cols.length, j: 0, ph: 'r', entry: '', res: [], done: false, ...extra }
}

describe('addition — colonnes', () => {
    it('calcule chiffres, retenues et résultat de chaque colonne', () => {
        // 4587 + 2736 = 7323
        const cols = buildColumns(4587, 2736)
        expect(cols.map((c) => c.r)).toEqual([3, 2, 3, 7])
        expect(cols.map((c) => c.carry)).toEqual([1, 1, 1, 0])
        expect(cols.map((c) => c.cin)).toEqual([0, 1, 1, 1])
        expect(cols[1].sum).toBe(12) // 8 + 3 + 1
        expect(carriesCount(cols)).toBe(3)
    })

    it('ajoute une colonne pour la retenue finale', () => {
        const cols = buildColumns(85, 47) // 132
        expect(cols).toHaveLength(3)
        expect(cols[2]).toMatchObject({ digits: [null, null], cin: 1, r: 1, extra: true })
    })

    it('gère des nombres de longueurs différentes', () => {
        const cols = buildColumns(12345, 67) // 12412
        expect(cols).toHaveLength(5)
        expect(cols[2]).toMatchObject({ digits: [3, null], cin: 1, sum: 4 })
        expect(cols.map((c) => c.r).reverse().join('')).toBe('12412')
    })

    it('écrit le calcul de la colonne avec la retenue en dernier', () => {
        const cols = buildColumns(4587, 2736)
        expect(columnExpression(cols[0])).toBe('7 + 6')
        expect(columnExpression(cols[1])).toBe('8 + 3 + 1')
    })

    it('ne pose la question de la retenue que si elle n’est pas évidente', () => {
        const cols = buildColumns(12345, 67)
        expect(asksCarry(cols[0])).toBe(true) // 5 + 7
        expect(asksCarry(cols[2])).toBe(true) // 3 + 1 (retenue entrante)
        expect(asksCarry(cols[3])).toBe(false) // on recopie 2
        expect(asksCarry(buildColumns(85, 47)[2])).toBe(false) // colonne de la retenue finale
    })
})

describe('addition — trois nombres', () => {
    it('additionne les trois chiffres de chaque colonne', () => {
        // 45 678 + 9 876 + 789 = 56 343
        const cols = buildColumns(45678, 9876, 789)
        expect(cols[0]).toMatchObject({ digits: [8, 6, 9], cin: 0, sum: 23, r: 3, carry: 2 })
        expect(cols[1]).toMatchObject({ digits: [7, 7, 8], cin: 2, sum: 24, r: 4, carry: 2 })
        expect(columnExpression(cols[1])).toBe('7 + 7 + 8 + 2')
        expect(cols.map((c) => c.r).reverse().join('')).toBe('56343')
    })

    it('recopie une retenue finale de 2', () => {
        const cols = buildColumns(99, 99, 9) // 207
        expect(cols.at(-1)).toMatchObject({ extra: true, cin: 2, r: 2 })
        expect(cols.map((c) => c.r).reverse().join('')).toBe('207')
    })

    it('pose les trois nombres, le trait sous le dernier', () => {
        const paper = buildPaper(stateFor(45678, [9876, 789]))
        expect(paper.rows).toHaveLength(5)
        expect(paper.rows[0].items.some((item) => item.text === '+')).toBe(false)
        expect(paper.rows[1].items[0]).toEqual({ col: 1, text: '+' })
        expect(paper.rows[2].items[0]).toEqual({ col: 1, text: '+' })
        expect(paper.rows[1].ul).toBeUndefined()
        expect(paper.rows[2].ul).toEqual([1, 6])
        expect(paper.rows[3].items).toEqual([{ col: 6, text: '', input: true }])
    })

    it('affiche une retenue de 2 au-dessus de la colonne suivante', () => {
        const paper = buildPaper(stateFor(45678, [9876, 789], { j: 1, res: [3] }))
        const dizaines = paper.rows[0].items.find((item) => item.col === 5)
        expect(dizaines.text).toBe('<span class="sm">2</span>7')
    })

    it('demande combien retenir et vérifie en retirant les nombres', () => {
        expect(buildInstruction(stateFor(45678, [9876, 789], { ph: 'c' }))).toContain('Combien faut-il <b>retenir</b>')
        const text = buildInstruction(stateFor(45678, [9876, 789], { done: true, j: 5 }))
        expect(text).toMatch(/45\s678 \+ 9\s876 \+ 789 = <b>56\s343<\/b>/)
        expect(text).toMatch(/Vérification : 56\s343 − 789 − 9\s876 = 45\s678/)
    })
})

describe('addition — feuille et consigne', () => {
    it('pose le calcul : nombre du haut, signe +, trait, résultat', () => {
        const paper = buildPaper(stateFor(4587, 2736))
        expect(paper.columnsCount).toBe(5)
        expect(paper.rows[1].items[0]).toEqual({ col: 1, text: '+' })
        expect(paper.rows[1].ul).toEqual([1, 5])
        expect(paper.rows[2].items).toEqual([{ col: 5, text: '', input: true }])
    })

    it('affiche la retenue au-dessus de la colonne suivante une fois la colonne terminée', () => {
        const before = buildPaper(stateFor(4587, 2736))
        expect(before.rows[0].items.some((item) => item.text.includes('sm'))).toBe(false)
        const after = buildPaper(stateFor(4587, 2736, { j: 1, res: [3] }))
        const dizaines = after.rows[0].items.find((item) => item.col === 4)
        expect(dizaines.text).toBe('<span class="sm">1</span>8')
    })

    it('donne une consigne par phase', () => {
        expect(buildInstruction(stateFor(4587, 2736))).toContain('7 + 6')
        expect(buildInstruction(stateFor(4587, 2736, { ph: 'c' }))).toContain('retenir 1')
        expect(buildInstruction(stateFor(85, 47, { j: 2 }))).toContain('reste que la retenue')
    })

    it('félicite avec la vérification par la soustraction', () => {
        const text = buildInstruction(stateFor(4587, 2736, { done: true, j: 4 }))
        expect(text).toMatch(/Bravo/)
        expect(text).toMatch(/Vérification : 7\s323 − 2\s736 = 4\s587/)
    })
})
