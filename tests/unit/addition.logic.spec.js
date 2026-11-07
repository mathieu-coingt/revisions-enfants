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
    const cols = buildColumns(a, b)
    return { a, b, cols, L: cols.length, j: 0, ph: 'r', entry: '', res: [], done: false, ...extra }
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
        expect(cols[2]).toMatchObject({ t: null, bt: null, cin: 1, r: 1, extra: true })
    })

    it('gère des nombres de longueurs différentes', () => {
        const cols = buildColumns(12345, 67) // 12412
        expect(cols).toHaveLength(5)
        expect(cols[2]).toMatchObject({ t: 3, bt: null, cin: 1, sum: 4 })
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
