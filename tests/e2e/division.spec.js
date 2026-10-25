import { test, expect } from '@playwright/test'
import { openHome, openCustomExercise, validate, typeAnswer, scorePill, instruction, feedback } from './helpers.js'

/** 846 ÷ 4 : quotient 211, reste 2. */
const STEPS = [
    { q: '2', p: '8', r: '0' },
    { q: '1', p: '4', r: '0' },
    { q: '1', p: '4', r: '2' },
]

test.describe('division posée', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Divisions posées/ }).click()
        await page.getByRole('button', { name: /Mode personnalisé/ }).click()
        await page.locator('#xm-dividend').fill('846')
        await page.locator('#xm-divisor').fill('4')
        await page.getByRole('button', { name: /parti/ }).click()
    })

    test('affiche le calcul personnalisé', async ({ page }) => {
        await expect(page.locator('.divisor')).toHaveText('4')
        await expect(instruction(page)).toContainText('La tranche est')
        await expect(page.getByText(/Perso/)).toBeVisible()
    })

    test('refuse un diviseur invalide', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Divisions posées/ }).click()
        await page.getByRole('button', { name: /Mode personnalisé/ }).click()
        await page.locator('#xm-dividend').fill('846')
        await page.locator('#xm-divisor').fill('0')
        await page.getByRole('button', { name: /parti/ }).click()

        await expect(page.getByText(/Vérifie tes nombres/)).toBeVisible()
    })

    test('avertit quand la réponse est trop grande', async ({ page }) => {
        await typeAnswer(page, '9')
        await validate(page)

        await expect(feedback(page)).toContainText('Trop grand')
    })

    test('se résout entièrement et attribue les points', async ({ page }) => {
        for (const [index, step] of STEPS.entries()) {
            await typeAnswer(page, step.q)
            await validate(page)
            await typeAnswer(page, step.p)
            await validate(page)
            await typeAnswer(page, step.r)
            await validate(page)

            if (index < STEPS.length - 1) {
                await page.getByRole('button', { name: /Abaisser/ }).click()
            }
        }

        await expect(instruction(page)).toContainText('Bravo')
        await expect(instruction(page)).toContainText('211 × 4 + 2 = 846')
        await expect(page.getByRole('button', { name: 'Nouvelle division 🚀' })).toBeVisible()
        // Mode personnalisé : 5 points.
        await expect(feedback(page)).toContainText('+5 points')
        await expect(scorePill(page)).toContainText('5')
    })

    test('peut poser la soustraction correspondante et revenir', async ({ page }) => {
        // On avance jusqu’à l’étape « soustrais » (reste de la première tranche).
        await typeAnswer(page, '2')
        await validate(page)
        await typeAnswer(page, '8')
        await validate(page)

        await page.getByRole('button', { name: /Poser la soustraction/ }).click()

        // Soustraction 8 − 8 : pas de retenue, on répond « oui ».
        await expect(instruction(page)).toContainText('Colonne des')
        await page.getByRole('button', { name: /Oui, je peux/ }).click()
        await typeAnswer(page, '0')
        await validate(page)

        await page.getByRole('button', { name: /Retour à l.exercice/ }).click()
        await expect(page.locator('.divisor')).toHaveText('4')

        // Le reste est pré-rempli : « Valider » fait passer à l’étape « abaisse ».
        await validate(page)
        await expect(page.getByRole('button', { name: /Abaisser/ })).toBeVisible()
    })

    test('permet de recommencer le même calcul', async ({ page }) => {
        await page.getByRole('button', { name: /Recommencer/ }).click()

        await expect(instruction(page)).toContainText('La tranche est')
        await expect(scorePill(page)).toContainText('0')
    })
})
