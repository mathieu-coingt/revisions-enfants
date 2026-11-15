import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel, openCustomExercise, validate, typeAnswer, scorePill, instruction, feedback } from './helpers.js'

/** 4587 + 2765 = 7352 (trois retenues, pas de retenue finale). */
const COLUMNS = [
    { digit: '2', carry: true },
    { digit: '5', carry: true },
    { digit: '3', carry: true },
    { digit: '7', carry: false },
]

async function solve(page, columns) {
    for (const column of columns) {
        await typeAnswer(page, column.digit)
        await validate(page)
        if (column.carry === undefined) continue
        await page.getByRole('button', { name: column.carry ? /Oui, je retiens 1/ : /Non, pas de retenue/ }).click()
    }
}

test.describe('addition posée', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Additions posées/)
    })

    test('propose les trois niveaux et leurs points', async ({ page }) => {
        await expect(page.getByRole('button', { name: /Facile/ })).toContainText('+5 points')
        await expect(page.getByRole('button', { name: /Moyen/ })).toContainText('+10 points')
        await expect(page.getByRole('button', { name: /Difficile/ })).toContainText('+15 points')
    })

    test('démarre une addition au niveau facile', async ({ page }) => {
        await chooseLevel(page, /Facile/)

        await expect(instruction(page)).toContainText('unités')
        await expect(page.getByText('Facile', { exact: true })).toBeVisible()
    })

    test('niveau difficile : trois nombres à additionner, retenue de 1 ou 2', async ({ page }) => {
        await expect(page.getByRole('button', { name: /Difficile/ })).toContainText('3 nombres')
        await chooseLevel(page, /Difficile/)

        // Trois lignes de nombres : deux signes « + » (devant le 2e et le 3e nombre).
        await expect(page.locator('.wrow .cell', { hasText: /^\+$/ })).toHaveCount(2)
        await expect(page.locator('.wrow').nth(2).locator('.ul')).toHaveCount(1)

        // La 1re colonne a 3 chiffres : on la calcule à partir de la feuille.
        const digits = await page.locator('.wrow .cell.hl').allInnerTexts()
        expect(digits).toHaveLength(3)
        const sum = digits.reduce((total, digit) => total + Number(digit), 0)
        await typeAnswer(page, String(sum % 10))
        await validate(page)

        await expect(instruction(page)).toContainText('Combien faut-il retenir')
        await expect(page.getByRole('button', { name: 'Je retiens 1' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Je retiens 2' })).toBeVisible()
        await page.getByRole('button', { name: sum >= 20 ? 'Je retiens 2' : sum >= 10 ? 'Je retiens 1' : /pas de retenue/ }).click()
        await expect(instruction(page)).toContainText('dizaines')
    })

    test('signale un calcul faux sans donner la réponse', async ({ page }) => {
        await openCustomExercise(page, { a: '4587', b: '2765' })
        await typeAnswer(page, '9')
        await validate(page)

        await expect(feedback(page)).toContainText('7 + 5')
        await expect(feedback(page)).not.toContainText('= 12')
    })

    test('avertit quand la retenue est mal choisie', async ({ page }) => {
        await openCustomExercise(page, { a: '4587', b: '2765' })
        await typeAnswer(page, '2')
        await validate(page)
        await page.getByRole('button', { name: /Non, pas de retenue/ }).click()

        await expect(feedback(page)).toContainText('10 ou plus')
    })

    test('se résout entièrement et attribue les points', async ({ page }) => {
        await openCustomExercise(page, { a: '4587', b: '2765' })
        await solve(page, COLUMNS)

        await expect(instruction(page)).toContainText('Bravo')
        await expect(instruction(page)).toContainText(/Vérification : 7\s352 − 2\s765 = 4\s587/)
        // Mode personnalisé : 5 points.
        await expect(feedback(page)).toContainText('+5 points')
        await expect(scorePill(page)).toContainText('5')
        await expect(page.getByRole('button', { name: /Encore une addition/ })).toBeVisible()
    })

    test('recopie la retenue finale dans une nouvelle colonne', async ({ page }) => {
        await openCustomExercise(page, { a: '85', b: '47' })
        await solve(page, [{ digit: '2', carry: true }, { digit: '3', carry: true }])

        await expect(instruction(page)).toContainText('retenue')
        await solve(page, [{ digit: '1' }])
        await expect(instruction(page)).toContainText(/85 \+ 47 = 132/)
    })

    test('refuse un nombre à virgule dans le formulaire', async ({ page }) => {
        await openCustomExercise(page, { a: '45,2', b: '12' })

        await expect(page.getByText(/nombres entiers/)).toBeVisible()
    })
})
