import { describe, it, expect } from 'vitest'
import { customFields as divisionFields, validateCustom as validateDivision, parseCustom as parseDivision } from '../../src/exercises/division/custom'
import { customFields as rulerFields, validateCustom as validateRuler, parseCustom as parseRuler } from '../../src/exercises/ruler/custom'
import { customFields as subsFields, validateCustom as validateSubs, parseCustom as parseSubs } from '../../src/exercises/subtraction/custom'

describe('formulaire « mon exercice » — division', () => {
    it('expose deux champs', () => {
        expect(divisionFields.map(f => f.id)).toEqual(['dividend', 'divisor'])
    })

    it('accepte un calcul valide', () => {
        expect(validateDivision({ dividend: '846', divisor: '4' })).toBeNull()
        expect(parseDivision({ dividend: '846', divisor: '4' })).toEqual({ dividend: 846, divisor: 4 })
    })

    it('refuse un diviseur nul ou négatif', () => {
        expect(validateDivision({ dividend: '846', divisor: '0' })).toContain('Vérifie tes nombres')
        expect(validateDivision({ dividend: '846', divisor: '-2' })).toContain('Vérifie tes nombres')
    })

    it('refuse un dividende inférieur au diviseur', () => {
        expect(validateDivision({ dividend: '3', divisor: '5' })).toContain('Vérifie tes nombres')
    })

    it('refuse des nombres trop grands', () => {
        expect(validateDivision({ dividend: '1000000', divisor: '4' })).toContain('trop grands')
    })
})

describe('formulaire « mon exercice » — soustraction', () => {
    it('accepte deux entiers valides', () => {
        expect(validateSubs({ a: '5321', b: '287' })).toBeNull()
        expect(parseSubs({ a: '5321', b: '287' })).toEqual({ a: 5321, b: 287 })
    })

    it('refuse un nombre à retirer nul', () => {
        expect(validateSubs({ a: '5321', b: '0' })).toContain('plus grand')
    })

    it('refuse des saisies non numériques', () => {
        expect(validateSubs({ a: 'abc', b: '287' })).toContain('entiers')
    })
})

describe('formulaire « mon exercice » — droite graduée', () => {
    it('accepte une droite bien découpée', () => {
        const values = { deb: '9,4', fin: '10,4', n: '10', a: '4' }
        expect(validateRuler(values)).toBeNull()
        expect(parseRuler(values)).toMatchObject({ d: 1, u: 10, s: 94, N: 10, h: 1, a: 4 })
    })

    it('refuse un écart qui ne se partage pas', () => {
        expect(validateRuler({ deb: '9,4', fin: '10,4', n: '7', a: '4' })).toContain('intervalles égaux')
    })

    it('refuse une flèche hors de la droite', () => {
        expect(validateRuler({ deb: '9,4', fin: '10,4', n: '10', a: '10' })).toContain('trait intérieur')
    })

    it('refuse une fin inférieure au début', () => {
        expect(validateRuler({ deb: '10,4', fin: '9,4', n: '10', a: '4' })).toContain('plus grande')
    })

    it('refuse un champ vide', () => {
        expect(validateRuler({ deb: '', fin: '10,4', n: '10', a: '4' })).toContain('Remplis tous les champs')
    })

    it('expose quatre champs', () => {
        expect(rulerFields.map(f => f.id)).toEqual(['deb', 'fin', 'n', 'a'])
        expect(subsFields.map(f => f.id)).toEqual(['a', 'b'])
    })
})

describe('formulaire « mon exercice » — lecture stricte des nombres', () => {
    it('ignore les séparateurs de milliers (espace, espace fine)', () => {
        expect(validateDivision({ dividend: '5 321', divisor: '4' })).toBeNull()
        expect(parseDivision({ dividend: '5 321', divisor: '4' })).toEqual({ dividend: 5321, divisor: 4 })
        expect(parseSubs({ a: '12 345', b: '287' })).toEqual({ a: 12345, b: 287 })
        expect(parseRuler({ deb: '1 000', fin: '3 000', n: '10', a: '4' })).toMatchObject({ s: 1000, h: 200 })
    })

    it('refuse les virgules et les caractères parasites au lieu de les tronquer', () => {
        expect(validateDivision({ dividend: '12,5', divisor: '4' })).toContain('entiers')
        expect(validateDivision({ dividend: '846abc', divisor: '4' })).toContain('entiers')
        expect(validateSubs({ a: '5321', b: '28,7' })).toContain('entiers')
        expect(validateSubs({ a: '53x21', b: '287' })).toContain('entiers')
        expect(validateRuler({ deb: '12abc', fin: '13', n: '10', a: '5' })).toContain('nombres positifs')
        expect(validateRuler({ deb: '9,4', fin: '10,4', n: '10,5', a: '4' })).toContain('entier entre 2 et 20')
    })

    it('refuse une droite négative (pas de touche « − » au pavé)', () => {
        expect(validateRuler({ deb: '-5', fin: '5', n: '10', a: '3' })).toContain('nombres positifs')
    })

    it('refuse une droite dont les réponses ne tiennent pas au pavé (9 caractères)', () => {
        expect(validateRuler({ deb: '1000000000', fin: '2000000000', n: '10', a: '5' })).toContain('trop grands')
        expect(validateRuler({ deb: '123456,7', fin: '123457,7', n: '10', a: '5' })).toBeNull()
        expect(validateRuler({ deb: '123456,789', fin: '123457,789', n: '10', a: '5' })).toContain('trop grands')
    })

    it('ouvre le pavé numérique sur téléphone pour tous les champs', () => {
        for (const field of [...divisionFields, ...rulerFields, ...subsFields]) {
            expect(field.inputmode).toMatch(/^(numeric|decimal)$/)
        }
    })
})

describe('formulaire « mon exercice » — champs vierges', () => {
    it('ne pré-remplit aucun champ', () => {
        for (const fields of [divisionFields, rulerFields, subsFields]) {
            for (const field of fields) {
                expect(field.value).toBe('')
            }
        }
    })

    it('refuse une soumission avec des champs vides', () => {
        expect(validateDivision({ dividend: '', divisor: '' })).toContain('Remplis tous les champs')
        expect(validateSubs({ a: '', b: '' })).toContain('Remplis tous les champs')
        expect(validateRuler({ deb: '', fin: '', n: '', a: '' })).toContain('Remplis tous les champs')
    })
})
