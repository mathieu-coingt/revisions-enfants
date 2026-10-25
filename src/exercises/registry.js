/**
 * Catalogue des exercices : libellés, niveaux, formulaire « mon exercice »
 * et points d'entrée. Le composant `ModeSelectionView` est générique :
 * il lit ce catalogue pour afficher l'écran « Choisis ton niveau ».
 */

import * as division from './division/state'
import * as ruler from './ruler/state'
import * as subtraction from './subtraction/state'
import {
    customFields as divisionFields,
    parseCustom as parseDivision,
    validateCustom as validateDivision,
} from './division/custom'
import {
    customFields as rulerFields,
    parseCustom as parseRuler,
    validateCustom as validateRuler,
} from './ruler/custom'
import {
    customFields as subsFields,
    parseCustom as parseSubs,
    validateCustom as validateSubs,
} from './subtraction/custom'

export const EXERCISES = {
    division: {
        view: 'division',
        title: 'Divisions posées',
        icon: 'divide',
        intro: 'Prêt à t’entraîner à poser des divisions comme un champion ?',
        levels: [
            { id: 'cm1', label: 'Niveau CM1', hint: 'Diviseur à 1 chiffre', variant: 'success', hintClass: 'bg-emerald-700' },
            { id: 'cm2', label: 'Niveau CM2', hint: 'Diviseur à 2 chiffres', variant: 'primary', hintClass: 'bg-indigo-700' },
        ],
        startLevel: division.startLevel,
        custom: {
            title: 'Créer ta division',
            hint: 'Choisis tes nombres',
            fields: divisionFields,
            validate: validateDivision,
            parse: parseDivision,
            start: division.startCustom,
        },
    },
    ruler: {
        view: 'ruler',
        title: 'Droites graduées',
        icon: 'ruler',
        intro: 'Prêt à t’entraîner à lire une droite graduée ?',
        levels: [
            { id: 'cm1', label: 'Niveau CM1', hint: 'Petites graduations', variant: 'success', hintClass: 'bg-emerald-700' },
            { id: 'cm2', label: 'Niveau CM2', hint: 'Grandes graduations', variant: 'primary', hintClass: 'bg-indigo-700' },
        ],
        startLevel: ruler.startLevel,
        custom: {
            title: 'Ma droite graduée',
            hint: 'Choisis ta droite',
            fields: rulerFields,
            validate: validateRuler,
            parse: parseRuler,
            start: ruler.startCustom,
        },
    },
    subs: {
        view: 'subs',
        title: 'Soustractions posées',
        icon: 'minus',
        intro: 'Prêt à t’entraîner à poser des soustractions ?',
        levels: [
            { id: 'cm1', label: 'Niveau CM1', hint: 'Nombres à 4 chiffres', variant: 'success', hintClass: 'bg-emerald-700' },
            { id: 'cm2', label: 'Niveau CM2', hint: 'Nombres à 5 ou 6 chiffres', variant: 'primary', hintClass: 'bg-indigo-700' },
        ],
        startLevel: subtraction.startLevel,
        custom: {
            title: 'Ma soustraction',
            hint: 'Choisis tes nombres',
            fields: subsFields,
            validate: validateSubs,
            parse: parseSubs,
            start: subtraction.startCustom,
        },
    },
}
