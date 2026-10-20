import { describe, it, expect } from 'vitest'
import { buildColumns, columnPhase, columnNames, buildPaper, buildInstruction } from '../../src/exercises/subtraction/logic'

describe('buildColumns', () => {
    it('découpe 523 − 47 avec les retenues', () => {
        const cols = buildColumns(523, 47, 0)
        expect(cols).toHaveLength(3)
        expect(cols[0]).toMatchObject({ t: 3, bt: 7, sub: 7, need: true, tp: 13, r: 6, cin: 0 })
        expect(cols[1]).toMatchObject({ t: 2, bt: 4, sub: 5, need: true, tp: 12, r: 7, cin: 1 })
        expect(cols[2]).toMatchObject({ t: 5, bt: null, sub: 1, need: false, tp: 5, r: 4, cin: 1 })
    })

    it('recompose le bon résultat', () => {
        const cols = buildColumns(523, 47, 0)
        const result = Number(cols.map(c => c.r).reverse().join(''))
        expect(result).toBe(523 - 47)
    })

    it('gère les décimales (nombres mis à l’échelle × 10^dp)', () => {
        // 12,5 − 2,3 → a = 125, b = 23, dp = 1
        const cols = buildColumns(125, 23, 1)
        expect(cols).toHaveLength(3)
        expect(Number(cols.map(c => c.r).reverse().join('')) / 10).toBeCloseTo(10.2, 5)
    })
})

describe('columnPhase', () => {
    it('demande une comparaison quand un chiffre du bas existe', () => {
        const cols = buildColumns(523, 47, 0)
        expect(columnPhase(cols, 0)).toBe('c')
        expect(columnPhase(cols, 2)).toBe('c')
    })

    it('passe directement au calcul quand il n’y a rien en dessous', () => {
        const cols = buildColumns(523, 23, 0)
        expect(columnPhase(cols, 2)).toBe('r')
    })
})

describe('columnNames', () => {
    it('nomme les colonnes de l’unité vers la gauche', () => {
        expect(columnNames(0)[0]).toBe('unités')
        expect(columnNames(0)[1]).toBe('dizaines')
        expect(columnNames(0)[2]).toBe('centaines')
        expect(columnNames(1)[0]).toBe('dixièmes')
        expect(columnNames(1)[1]).toBe('unités')
    })
})

describe('buildPaper', () => {
    const state = { cols: buildColumns(523, 47, 0), L: 3, j: 0, ph: 'c', res: [], entry: '', dp: 0, done: false, a: 523, b: 47 }

    it('prépare 4 lignes et le nombre de colonnes', () => {
        const paper = buildPaper(state)
        expect(paper.rows).toHaveLength(4)
        expect(paper.columnsCount).toBe(4)
    })

    it('place le signe moins sur la ligne du bas', () => {
        const paper = buildPaper(state)
        expect(paper.rows[1].items[0]).toMatchObject({ col: 1, text: '−' })
    })

    it('retourne une feuille vide sans colonnes', () => {
        const paper = buildPaper({ cols: [], L: 0, j: 0, ph: 'c', res: [], entry: '', dp: 0, done: false })
        expect(paper.rows).toHaveLength(1)
    })
})

describe('buildInstruction', () => {
    const state = { cols: buildColumns(523, 47, 0), L: 3, j: 0, ph: 'c', res: [], entry: '', dp: 0, done: false, a: 523, b: 47 }

    it('annonce la colonne à traiter', () => {
        expect(buildInstruction(state)).toContain('Colonne des')
    })

    it('felicite et vérifie à la fin', () => {
        const text = buildInstruction({ ...state, done: true, j: 3, ph: 'r' })
        expect(text).toContain('Bravo')
        expect(text).toContain('523 − 47 =')
        expect(text).toContain('476')
        expect(text).toContain('476 + 47 = 523')
    })
})
