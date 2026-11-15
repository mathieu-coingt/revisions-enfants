/**
 * Catalogue des exercices : libellés, niveaux, formulaire « mon exercice »
 * et points d'entrée. Le composant `ModeSelectionView` est générique :
 * il lit ce catalogue pour afficher l'écran « Choisis ton niveau ».
 */

import * as division from './division/state'
import * as ruler from './ruler/state'
import * as subtraction from './subtraction/state'
import * as addition from './addition/state'
import * as multiplication from './multiplication/state'
import * as tables from './tables/state'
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
import {
    customFields as addFields,
    parseCustom as parseAdd,
    validateCustom as validateAdd,
} from './addition/custom'
import {
    customFields as mulFields,
    parseCustom as parseMul,
    validateCustom as validateMul,
} from './multiplication/custom'

export const EXERCISES = {
    division: {
        view: 'division',
        title: 'Divisions posées',
        icon: 'divide',
        intro: 'Prêt à t’entraîner à poser des divisions comme un champion ?',
        levels: [
            { id: 'facile', label: 'Facile', hint: 'Jusqu’aux centaines, diviseur à 1 chiffre', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: 'Jusqu’aux milliers, diviseur à 2 chiffres', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: 'Jusqu’à 99 000, diviseur à 2 chiffres', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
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
            { id: 'facile', label: 'Facile', hint: 'De 0 à 100, sans virgule', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: 'De 0 à 1 000, sans virgule', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: 'Virgules jusqu’à 100, entiers jusqu’à 99 000', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
        ],
        startLevel: ruler.startLevel,
        custom: {
            title: 'Créer ta droite graduée',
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
            { id: 'facile', label: 'Facile', hint: 'Dizaines uniquement', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: 'Centaines et milliers', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: 'Jusqu’à 99 000', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
        ],
        startLevel: subtraction.startLevel,
        custom: {
            title: 'Créer ta soustraction',
            hint: 'Choisis tes nombres',
            fields: subsFields,
            validate: validateSubs,
            parse: parseSubs,
            start: subtraction.startCustom,
        },
    },
    add: {
        view: 'add',
        title: 'Additions posées',
        icon: 'plus',
        intro: 'Prêt à t’entraîner à poser des additions ?',
        // Barème propre (cf. POINTS_BY_EXERCISE.add) : 5 / 10 / 15 points.
        levels: [
            { id: 'facile', label: 'Facile', hint: 'Dizaines uniquement', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: 'Centaines et milliers', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: '3 nombres, jusqu’à 99 000', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
        ],
        startLevel: addition.startLevel,
        custom: {
            title: 'Créer ton addition',
            hint: 'Choisis tes nombres',
            fields: addFields,
            validate: validateAdd,
            parse: parseAdd,
            start: addition.startCustom,
        },
    },
    mul: {
        view: 'mul',
        title: 'Multiplications posées',
        icon: 'times',
        intro: 'Prêt à t’entraîner à poser des multiplications ?',
        // Barème propre (cf. POINTS_BY_EXERCISE.mul) : 10 / 15 / 20 points.
        levels: [
            { id: 'facile', label: 'Facile', hint: 'Dizaines × unités', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: 'Centaines × dizaines', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: 'Milliers × centaines', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
        ],
        startLevel: multiplication.startLevel,
        custom: {
            title: 'Créer ta multiplication',
            hint: 'Choisis tes nombres',
            fields: mulFields,
            validate: validateMul,
            parse: parseMul,
            start: multiplication.startCustom,
        },
    },
    tables: {
        view: 'tables',
        title: 'Tables de multiplication',
        icon: 'table',
        intro: 'Prêt à réviser tes tables de multiplication ?',
        // Cet exercice a son propre écran de préparation : d'abord les tables
        // à réviser, puis le niveau (durée de la partie + points gagnés).
        setupTitle: 'Prépare ta partie',
        sections: [
            {
                // L'identifiant de la section est la clé transmise au module
                // d'état : `mode` = 'all' | 'one' (toutes les tables / une table).
                id: 'mode',
                title: '1 · Choisis tes tables',
                options: [
                    { id: 'all', label: 'Toutes les tables', hint: 'Mélangées au hasard', icon: 'random' },
                    {
                        id: 'one',
                        label: 'Une seule table',
                        hint: 'Tu choisis laquelle',
                        icon: 'target',
                        children: {
                            id: 'table',
                            title: 'Quelle table ?',
                            // 2 lignes de 4 colonnes (les tables de 2 à 9).
                            // La table de 10 n'est pas proposée ici : elle est
                            // trop simple (elle reste dans « Toutes les tables »).
                            columns: 4,
                            options: [
                                { id: '2', label: 'Table du 2', small: 'table du', big: '2' },
                                { id: '3', label: 'Table du 3', small: 'table du', big: '3' },
                                { id: '4', label: 'Table du 4', small: 'table du', big: '4' },
                                { id: '5', label: 'Table du 5', small: 'table du', big: '5' },
                                { id: '6', label: 'Table du 6', small: 'table du', big: '6' },
                                { id: '7', label: 'Table du 7', small: 'table du', big: '7' },
                                { id: '8', label: 'Table du 8', small: 'table du', big: '8' },
                                { id: '9', label: 'Table du 9', small: 'table du', big: '9' },
                            ],
                        },
                    },
                ],
            },
        ],
        levelsTitle: '2 · Choisis ton niveau',
        levels: [
            { id: 'facile', label: 'Facile', hint: '2 minutes', variant: 'success', hintClass: 'bg-emerald-700', icon: 'bars-1' },
            { id: 'moyen', label: 'Moyen', hint: '1 min 30', variant: 'primary', hintClass: 'bg-indigo-700', icon: 'bars-2' },
            { id: 'difficile', label: 'Difficile', hint: '1 minute', variant: 'warning', hintClass: 'bg-amber-700', icon: 'bars-3' },
        ],
        startLevel: tables.startLevel,
    },
}
