import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel, openCustomExercise, validate, typeAnswer, scorePill, instruction, feedback } from './helpers.js'

/**
 * 347 × 26 = 9 022, saisi case par case :
 * - ligne × 6 : 2, 8, 0 puis la retenue 2 (2 082) ;
 * - ligne × 2 (dizaines) : le 0 de décalage, puis 4, 9, 6 (6 940) ;
 * - addition des lignes : 2, 2, 0, 9.
 */
const ANSWERS = ['2', '8', '0', '2', '0', '4', '9', '6', '2', '2', '0', '9']

async function solve(page, answers) {
    for (const answer of answers) {
        await typeAnswer(page, answer)
        await validate(page)
    }
}

test.describe('multiplication posée', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Multiplications posées/)
    })

    test('propose les trois niveaux et leurs points', async ({ page }) => {
        await expect(page.getByRole('button', { name: /Facile/ })).toContainText('+10 points')
        await expect(page.getByRole('button', { name: /Facile/ })).toContainText('Dizaines × unités')
        await expect(page.getByRole('button', { name: /Moyen/ })).toContainText('+15 points')
        await expect(page.getByRole('button', { name: /Moyen/ })).toContainText('Centaines × dizaines')
        await expect(page.getByRole('button', { name: /Difficile/ })).toContainText('+20 points')
        await expect(page.getByRole('button', { name: /Difficile/ })).toContainText('Milliers × centaines')
    })

    test('niveau facile : un nombre de 2 chiffres multiplié par 1 chiffre', async ({ page }) => {
        await chooseLevel(page, /Facile/)

        await expect(page.getByText('Facile', { exact: true })).toBeVisible()
        await expect(instruction(page)).toContainText('Calcule')
        const rows = page.locator('.wrow')
        await expect(rows.nth(0).locator('.cell')).toHaveCount(2)
        await expect(rows.nth(1).locator('.cell')).toHaveCount(2) // « × » + 1 chiffre
    })

    test('niveau difficile : un nombre de 4 chiffres multiplié par 3 chiffres', async ({ page }) => {
        await chooseLevel(page, /Difficile/)

        const rows = page.locator('.wrow')
        await expect(rows.nth(0).locator('.cell')).toHaveCount(4)
        await expect(rows.nth(1).locator('.cell')).toHaveCount(4) // « × » + 3 chiffres
    })

    test('signale un calcul faux sans donner la réponse', async ({ page }) => {
        await openCustomExercise(page, { a: '347', b: '26' })
        await expect(instruction(page)).toContainText('7 × 6')
        await typeAnswer(page, '9')
        await validate(page)

        await expect(feedback(page)).toContainText('Pas tout à fait')
        await expect(feedback(page)).not.toContainText('42')
    })

    test('annonce la retenue et décale la deuxième ligne', async ({ page }) => {
        await openCustomExercise(page, { a: '347', b: '26' })
        await solve(page, ANSWERS.slice(0, 1))
        await expect(feedback(page)).toContainText('on retient 4')
        await expect(instruction(page)).toContainText('4 × 6 + 4')

        await solve(page, ANSWERS.slice(1, 4))
        await expect(instruction(page)).toContainText('dizaines')
        await expect(instruction(page)).toContainText('0')
    })

    test('se résout entièrement et attribue les points une seule fois', async ({ page }) => {
        await openCustomExercise(page, { a: '347', b: '26' })
        await solve(page, ANSWERS)

        await expect(instruction(page)).toContainText(/9\s022/)
        await expect(scorePill(page)).toContainText('5')
        await expect(page.getByTestId('confetti')).toHaveAttribute('data-burst', '1')

        await page.getByRole('button', { name: 'Recommencer' }).click()
        await solve(page, ANSWERS)
        await expect(instruction(page)).toContainText(/9\s022/)
        await expect(scorePill(page)).toContainText('5')
    })

    test('« Encore une multiplication » garde la forme du calcul personnalisé', async ({ page }) => {
        await openCustomExercise(page, { a: '347', b: '26' })
        await solve(page, ANSWERS)
        await page.getByRole('button', { name: /Encore une multiplication/ }).click()

        await expect(page.getByText('Perso', { exact: true })).toBeVisible()
        const rows = page.locator('.wrow')
        await expect(rows.nth(0).locator('.cell')).toHaveCount(3)
        await expect(rows.nth(1).locator('.cell')).toHaveCount(3)
    })
})
