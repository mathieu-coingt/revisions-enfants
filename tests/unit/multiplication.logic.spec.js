import { describe, it, expect } from 'vitest'
import {
    buildLines, buildSumColumns, buildPaper, buildInstruction, cellExpression, digitsOf, productLength,
} from '../../src/exercises/multiplication/logic'

/** État minimal pour les fonctions de rendu. */
const stateFor = (a, b, extra = {}) => {
    const lines = buildLines(a, b)
    return {
        a, b, lines, sumCols: buildSumColumns(lines), L: productLength(a, b),
        ph: 'm', li: 0, k: 0, sj: 0, res: [], entry: '', done: false, ...extra,
    }
}

describe('multiplication — produits partiels', () => {
    it('découpe 47 × 6 en une seule ligne avec retenues', () => {
        const lines = buildLines(47, 6)
        expect(lines).toHaveLength(1)
        const cells = lines[0].cells
        expect(cells.map(cell => cell.kind)).toEqual(['mul', 'mul', 'carry'])
        expect(cells.map(cell => cell.value)).toEqual([2, 8, 2])
        expect(cells[0]).toMatchObject({ top: 7, digit: 6, cin: 0, product: 42, carry: 4 })
        expect(cells[1]).toMatchObject({ top: 4, digit: 6, cin: 4, product: 28, carry: 2 })
        expect(lines[0].value).toBe(282)
    })

    it('décale la ligne des dizaines avec un 0', () => {
        const lines = buildLines(347, 26)
        expect(lines.map(line => line.value)).toEqual([347 * 6, 347 * 20])
        expect(lines[1].cells[0]).toEqual({ kind: 'zero', pos: 0, value: 0 })
        expect(lines[1].cells.map(cell => cell.pos)).toEqual([0, 1, 2, 3])
    })

    it('met deux 0 pour la ligne des centaines', () => {
        const lines = buildLines(4587, 326)
        expect(lines).toHaveLength(3)
        expect(lines[2].cells.slice(0, 2).map(cell => cell.kind)).toEqual(['zero', 'zero'])
    })

    it('saute la ligne d’un chiffre 0 du multiplicateur', () => {
        const lines = buildLines(347, 205)
        expect(lines.map(line => line.rank)).toEqual([0, 2])
        expect(lines.map(line => line.value)).toEqual([1735, 69400])
    })

    it('chaque ligne écrit exactement la valeur de son produit partiel', () => {
        for (const [a, b] of [[47, 6], [347, 26], [9999, 999], [1000, 111], [58, 9]]) {
            for (const line of buildLines(a, b)) {
                const written = Number(line.cells.map(cell => cell.value).reverse().join(''))
                expect(written).toBe(line.value)
            }
        }
    })

    it('l’addition des lignes donne le produit', () => {
        for (const [a, b] of [[347, 26], [9999, 999], [4587, 326], [123, 45]]) {
            const cols = buildSumColumns(buildLines(a, b))
            expect(Number(cols.map(col => col.r).reverse().join(''))).toBe(a * b)
            expect(cols).toHaveLength(productLength(a, b))
        }
    })

    it('pas d’addition s’il n’y a qu’une ligne', () => {
        expect(buildSumColumns(buildLines(47, 6))).toEqual([])
        expect(buildSumColumns(buildLines(47, 20))).toEqual([])
    })

    it('helpers', () => {
        expect(digitsOf(347)).toEqual([7, 4, 3])
        expect(productLength(9999, 999)).toBe(7)
        expect(cellExpression({ top: 7, digit: 6, cin: 4 })).toBe('7 × 6 + 4')
        expect(cellExpression({ top: 7, digit: 6, cin: 0 })).toBe('7 × 6')
    })
})

describe('multiplication — feuille', () => {
    it('pose le nombre du haut, le multiplicateur et la case de saisie', () => {
        const paper = buildPaper(stateFor(47, 6))
        expect(paper.columnsCount).toBe(4)
        expect(paper.rows[0].items.map(item => item.text)).toEqual(['7', '4'])
        expect(paper.rows[1].items[0].text).toBe('×')
        expect(paper.rows[1].ul).toEqual([1, 4])
        expect(paper.rows[2].items).toEqual([{ col: 4, text: '', input: true }])
        // chiffres multipliés surlignés
        expect(paper.rows[0].items[0].hl).toBe(true)
        expect(paper.rows[1].items[1].hl).toBe(true)
    })

    it('affiche la retenue en petit au-dessus du chiffre multiplié', () => {
        const paper = buildPaper(stateFor(47, 6, { k: 1 }))
        expect(paper.rows[0].items[1].text).toBe('<span class="sm">4</span>4')
        expect(paper.rows[2].items[0]).toMatchObject({ text: '2', w: true })
    })

    it('marque en rouge (shift) le 0 de décalage, et lui seul', () => {
        const paper = buildPaper(stateFor(347, 26, { ph: 's', li: 2 }))
        const [, zero, ...others] = paper.rows[3].items // « + », puis le 0 de la ligne des dizaines
        expect(zero).toMatchObject({ text: '0', shift: true })
        expect(others.every(item => !item.shift)).toBe(true)
        expect(paper.rows[2].items.every(item => !item.shift)).toBe(true)
    })

    it('colore aussi la case de saisie du 0 de décalage', () => {
        const paper = buildPaper(stateFor(347, 26, { li: 1, k: 0 }))
        expect(paper.rows[3].items.at(-1)).toMatchObject({ input: true, shift: true })
        const next = buildPaper(stateFor(347, 26, { li: 1, k: 1 }))
        expect(next.rows[3].items.at(-1)).toMatchObject({ input: true })
        expect(next.rows[3].items.at(-1).shift).toBeUndefined()
    })

    it('ajoute les lignes partielles et la ligne du résultat', () => {
        const paper = buildPaper(stateFor(347, 26, { ph: 's', li: 2 }))
        // haut, ×, 2 lignes, résultat, ligne vide
        expect(paper.rows).toHaveLength(6)
        expect(paper.rows[3].items[0].text).toBe('+')
        expect(paper.rows[3].ul).toEqual([1, 5])
        expect(paper.rows[4].items).toEqual([{ col: 5, text: '', input: true }])
    })
})

describe('multiplication — consignes', () => {
    it('guide case par case', () => {
        expect(buildInstruction(stateFor(47, 6))).toContain('7 × 6')
        expect(buildInstruction(stateFor(47, 6, { k: 1 }))).toContain('4 × 6 + 4</b> (avec la retenue)')
        expect(buildInstruction(stateFor(47, 6, { k: 2 }))).toContain('Il ne reste que la retenue')
        expect(buildInstruction(stateFor(347, 26, { li: 1 }))).toContain('<b>dizaines</b> (<b>2</b>)')
        expect(buildInstruction(stateFor(347, 26, { ph: 's' }))).toContain('Additionne les lignes')
        expect(buildInstruction(stateFor(347, 26, { done: true }))).toContain('9 022')
    })
})
