import { test, expect } from '@playwright/test'
import { openHome, openCustomExercise, validate, typeAnswer, scorePill, instruction, feedback } from './helpers.js'

/** 9,4 → 10,4 avec 10 intervalles, flèche sur le trait n°4 (valeur 9,8). */
const ANSWERS = ['10', '1', '0,1', '9,5', '9,6', '9,7', '9,8']

test.describe('droite graduée', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Droites graduées/ }).click()
        await openCustomExercise(page, { deb: '9,4', fin: '10,4', n: '10', a: '4' })
    })

    test('affiche le tracé et la consigne', async ({ page }) => {
        await expect(page.getByRole('img')).toBeVisible()
        await expect(instruction(page)).toContainText('intervalles')
    })

    test('refuse un écart qui ne se partage pas', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Droites graduées/ }).click()
        await openCustomExercise(page, { deb: '9,4', fin: '10,4', n: '7', a: '4' })

        await expect(page.getByText(/intervalles égaux/)).toBeVisible()
    })

    test('avertit sur une mauvaise réponse', async ({ page }) => {
        await typeAnswer(page, '5')
        await validate(page)

        await expect(feedback(page)).toContainText('Recompte')
    })

    test('se résout entièrement et attribue les points', async ({ page }) => {
        for (const answer of ANSWERS) {
            await typeAnswer(page, answer)
            await validate(page)
        }

        await expect(instruction(page)).toContainText('Bravo')
        await expect(instruction(page)).toContainText('La flèche indique 9,8')
        // Mode personnalisé : 5 points.
        await expect(feedback(page)).toContainText('+5 points')
        await expect(scorePill(page)).toContainText('5')
    })

    test('accepte une réponse directe quand on connaît le résultat', async ({ page }) => {
        await page.getByRole('button', { name: /Je connais la réponse/ }).click()
        await typeAnswer(page, '9,8')
        await validate(page)

        await expect(instruction(page)).toContainText('Bravo')
        await expect(feedback(page)).toContainText('+5 points')
        await expect(scorePill(page)).toContainText('5')
    })

    test('refuse une réponse directe qui n’est juste qu’une fois arrondie', async ({ page }) => {
        await page.getByRole('button', { name: /Je connais la réponse/ }).click()
        await typeAnswer(page, '9,82')
        await validate(page)

        await expect(feedback(page)).toContainText('Ce n’est pas ça')
        await expect(scorePill(page)).toContainText('0')
    })

    test('refuse une droite négative dans le formulaire', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Droites graduées/ }).click()
        await openCustomExercise(page, { deb: '-5', fin: '5', n: '10', a: '3' })

        await expect(page.getByText(/nombres positifs/)).toBeVisible()
    })

    test('accepte une distance ≥ 1000 rapportée par la soustraction posée', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Droites graduées/ }).click()
        await openCustomExercise(page, { deb: '1000', fin: '3000', n: '10', a: '4' })

        await typeAnswer(page, '10')
        await validate(page)

        // 3 000 − 1 000 : 4 colonnes sans retenue → résultat 2 000.
        await page.getByRole('button', { name: 'Poser la soustraction' }).click()
        for (const digit of ['0', '0', '0', '2']) {
            await page.getByRole('button', { name: /Oui, je peux/ }).click()
            await typeAnswer(page, digit)
            await validate(page)
        }
        await expect(instruction(page)).toContainText(/2\s000/)
        await page.getByRole('button', { name: /Retour à l’exercice/ }).click()

        await validate(page)
        await expect(feedback(page)).toContainText('Correct')
        await page.screenshot({ path: '.ui-screenshots/ruler-distance-1000.png' })
    })
})
