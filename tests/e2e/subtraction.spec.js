import { test, expect } from '@playwright/test'
import { openHome, openCustomExercise, validate, typeAnswer, scorePill, instruction, feedback } from './helpers.js'

/** 5321 − 287 = 5034 (deux retenues). */
const COLUMNS = [
    { need: true, digit: '4' },
    { need: true, digit: '3' },
    { need: false, digit: '0' },
    { need: false, digit: '5' },
]

test.describe('soustraction posée', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Soustractions posées/ }).click()
        await openCustomExercise(page, { a: '5321', b: '287' })
    })

    test('affiche le calcul personnalisé', async ({ page }) => {
        await expect(instruction(page)).toContainText('Colonne des')
        await expect(page.getByRole('button', { name: /Oui, je peux/ })).toBeVisible()
    })

    test('avertit quand la comparaison est fausse', async ({ page }) => {
        // La colonne des unités a besoin d’une retenue : « Oui » est faux.
        await page.getByRole('button', { name: /Oui, je peux/ }).click()

        await expect(feedback(page)).toContainText('Compare')
    })

    test('se résout entièrement et attribue les points', async ({ page }) => {
        for (const column of COLUMNS) {
            if (column.need) {
                await page.getByRole('button', { name: /ajoute 10/ }).click()
            } else if (await page.getByRole('button', { name: /Oui, je peux/ }).count()) {
                await page.getByRole('button', { name: /Oui, je peux/ }).click()
            }
            await typeAnswer(page, column.digit)
            await validate(page)
        }

        await expect(instruction(page)).toContainText('Bravo')
        // Le résultat est formaté à la française : « 5 034 » (espace fine insécable).
        await expect(instruction(page)).toContainText(/Vérification : 5\s034 \+ 287 = 5\s321/)
        // Mode personnalisé : 5 points.
        await expect(feedback(page)).toContainText('+5 points')
        await expect(scorePill(page)).toContainText('5')
    })

    test('lit un nombre écrit avec un séparateur de milliers dans le formulaire', async ({ page }) => {
        // « 5 321 » était lu 5 par parseInt : la soustraction devenait impossible.
        await openHome(page)
        await page.getByRole('button', { name: /Soustractions posées/ }).click()
        await openCustomExercise(page, { a: '5 321', b: '287' })

        for (const column of COLUMNS) {
            if (column.need) {
                await page.getByRole('button', { name: /ajoute 10/ }).click()
            } else if (await page.getByRole('button', { name: /Oui, je peux/ }).count()) {
                await page.getByRole('button', { name: /Oui, je peux/ }).click()
            }
            await typeAnswer(page, column.digit)
            await validate(page)
        }
        await expect(instruction(page)).toContainText(/Vérification : 5\s034 \+ 287 = 5\s321/)
    })

    test('refuse un nombre à virgule dans le formulaire', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Soustractions posées/ }).click()
        await openCustomExercise(page, { a: '5321', b: '28,7' })

        await expect(page.getByText(/nombres entiers/)).toBeVisible()
    })

    test('permet de recommencer sans changer de niveau', async ({ page }) => {
        await page.getByRole('button', { name: /Recommencer/ }).click()

        await expect(instruction(page)).toContainText('Colonne des')
        await expect(scorePill(page)).toContainText('0')
    })
})
