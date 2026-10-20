import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel, scorePill, homeButton, instruction } from './helpers.js'

test.describe('accueil', () => {
    test('affiche le titre et les trois exercices', async ({ page }) => {
        await openHome(page)

        await expect(page.getByRole('heading', { name: 'Révisions CM1 - CM2' })).toBeVisible()
        await expect(page.getByRole('button', { name: /Divisions posées/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Droites graduées/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Soustractions posées/ })).toBeVisible()
    })

    test('démarre avec zéro point', async ({ page }) => {
        await openHome(page)
        await expect(scorePill(page)).toContainText('0')
    })

    test('n’affiche pas de bouton « Accueil » sur l’accueil', async ({ page }) => {
        await openHome(page)
        await expect(page.getByRole('button', { name: /Accueil/ })).toHaveCount(0)
    })

    test('mène à l’écran de choix de niveau pour les divisions', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Divisions posées/ }).click()

        await expect(page.getByRole('heading', { name: 'Choisis ton niveau' })).toBeVisible()
        await expect(page.getByRole('button', { name: /Niveau CM1/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Niveau CM2/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Mode personnalisé/ })).toBeVisible()
    })

    test('permet de revenir à l’accueil depuis un exercice', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Soustractions posées/)
        await chooseLevel(page)

        await expect(instruction(page)).toContainText('Colonne des')
        await homeButton(page).click()

        await expect(page.getByRole('heading', { name: 'Révisions CM1 - CM2' })).toBeVisible()
        await expect(page.getByRole('button', { name: /Divisions posées/ })).toBeVisible()
    })

    test('ouvre la droite graduée avec son tracé SVG', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Droites graduées/)
        await chooseLevel(page)

        await expect(page.getByRole('img')).toBeVisible()
        await expect(page.getByRole('button', { name: /Je connais la réponse/ })).toBeVisible()
    })

    test('conserve le score après un rechargement', async ({ page }) => {
        await openHome(page)
        await page.evaluate(() => localStorage.setItem('revisions-enfants:score', '30'))
        await page.reload()

        await expect(scorePill(page)).toContainText('30')
    })

    test('réinitialise le score depuis le bouton de l’en-tête', async ({ page }) => {
        await openHome(page)
        await page.evaluate(() => localStorage.setItem('revisions-enfants:score', '30'))
        await page.reload()
        await expect(scorePill(page)).toContainText('30')

        await scorePill(page).click()
        await expect(page.getByRole('heading', { name: 'Réinitialiser le score ?' })).toBeVisible()

        await page.getByRole('button', { name: /Remettre à 0/ }).click()

        await expect(scorePill(page)).toContainText('0')
        expect(await page.evaluate(() => localStorage.getItem('revisions-enfants:score'))).toBe('0')
    })
})
