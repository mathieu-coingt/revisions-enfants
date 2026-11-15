import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel, scorePill, homeButton, instruction } from './helpers.js'

test.describe('accueil', () => {
    test('affiche le titre et les trois exercices', async ({ page }) => {
        await openHome(page)

        await expect(page.getByRole('heading', { name: 'Révisions' })).toBeVisible()
        await expect(page.getByRole('button', { name: /Divisions posées/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Droites graduées/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Soustractions posées/ })).toBeVisible()
    })

    test('présente les exercices dans l’ordre voulu', async ({ page }) => {
        await openHome(page)

        const cards = page.locator('main .grid').getByRole('button')
        await expect(cards).toHaveText([
            /Additions posées/,
            /Soustractions posées/,
            /Multiplications posées/,
            /Tables de multiplication/,
            /Divisions posées/,
            /Droites graduées/,
        ])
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
        for (const level of [/Facile/, /Moyen/, /Difficile/]) {
            await expect(page.getByRole('button', { name: level })).toBeVisible()
        }
        await expect(page.getByText(/CM1|CM2/)).toHaveCount(0)
        await expect(page.getByRole('button', { name: /Mode personnalisé/ })).toBeVisible()
    })

    test('indique le score gagnable pour chaque niveau', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Divisions posées/ }).click()

        await expect(page.getByRole('button', { name: /Facile/ })).toContainText('+10 points')
        await expect(page.getByRole('button', { name: /Moyen/ })).toContainText('+15 points')
        await expect(page.getByRole('button', { name: /Difficile/ })).toContainText('+20 points')
        await expect(page.getByRole('button', { name: /Mode personnalisé/ })).toContainText('+5 points')
    })

    test('permet de revenir à l’accueil depuis un exercice', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Soustractions posées/)
        await chooseLevel(page)

        await expect(instruction(page)).toContainText('Colonne des')
        await homeButton(page).click()

        await expect(page.getByRole('heading', { name: 'Révisions' })).toBeVisible()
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

    test('bascule entre le mode clair et le mode sombre', async ({ page }) => {
        await openHome(page)

        const toggle = page.getByTestId('theme-toggle')
        await expect(toggle).toHaveAttribute('aria-label', 'Passer en mode sombre')
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

        await toggle.click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await expect(toggle).toHaveAttribute('aria-label', 'Passer en mode clair')

        await toggle.click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    })

    test('conserve le thème choisi après un rechargement', async ({ page }) => {
        await openHome(page)

        await page.getByTestId('theme-toggle').click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

        await page.reload()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await expect(page.getByTestId('theme-toggle')).toHaveAttribute('aria-label', 'Passer en mode clair')
    })
})

test.describe('PWA', () => {
    test('expose un manifeste installable avec ses icônes', async ({ page }) => {
        await openHome(page)

        const manifest = await page.request.get('/site.webmanifest')
        expect(manifest.status()).toBe(200)

        const data = await manifest.json()
        expect(data.name).toBe('Révisions')
        expect(data.start_url).toBe('/')
        expect(data.display).toBe('standalone')
        expect(data.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
    })

    test('sert les favicons et l’icône iOS', async ({ page }) => {
        await openHome(page)

        for (const path of ['/favicon.svg', '/favicon.ico', '/favicon-32.png', '/apple-touch-icon.png', '/icon-192.png']) {
            const response = await page.request.get(path)
            expect(response.status(), path).toBe(200)
        }
    })

    test('déclare les icônes dans le head de la page', async ({ page }) => {
        await openHome(page)

        await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest')
        await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png')
        await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg')
    })

    test('affiche le barème Facile / Moyen / Difficile de chaque exercice posé', async ({ page }) => {
        const scales = [
            [/Additions posées/, [5, 10, 15]],
            [/Soustractions posées/, [5, 10, 15]],
            [/Multiplications posées/, [10, 15, 20]],
            [/Divisions posées/, [10, 15, 20]],
            [/Droites graduées/, [5, 10, 15]],
        ]
        for (const [exercise, points] of scales) {
            await openHome(page)
            await openExercise(page, exercise)
            const levels = page.getByTestId('levels').getByRole('button')
            await expect(levels).toHaveCount(3)
            for (const [i, label] of ['Facile', 'Moyen', 'Difficile'].entries()) {
                await expect(levels.nth(i)).toContainText(label)
                await expect(levels.nth(i)).toContainText(`+${points[i]} points`)
            }
        }
    })

    test('le logo « Révisions » ramène à l’accueil, depuis l’écran des niveaux comme depuis un exercice', async ({ page }) => {
        const logo = page.getByTestId('home-logo')
        const homeCard = page.getByRole('button', { name: /Divisions posées/ })

        await openHome(page)
        await expect(logo).toHaveAccessibleName('Révisions')

        await openExercise(page, /Additions posées/)
        await logo.click()
        await expect(homeCard).toBeVisible()

        await openExercise(page, /Soustractions posées/)
        await chooseLevel(page)
        await logo.click()
        await expect(homeCard).toBeVisible()
    })

    test('chaque exercice propose « Changer de niveau » et plus de « Mode personnalisé »', async ({ page }) => {
        const exercises = [
            [/Additions posées/, true],
            [/Soustractions posées/, true],
            [/Multiplications posées/, true],
            [/Tables de multiplication/, false],
            [/Divisions posées/, true],
            [/Droites graduées/, true],
        ]
        for (const [exercise, hasRestart] of exercises) {
            await openHome(page)
            await openExercise(page, exercise)
            await chooseLevel(page)

            await expect(page.getByRole('button', { name: 'Mode personnalisé' })).toHaveCount(0)
            await expect(page.getByRole('button', { name: 'Recommencer' })).toHaveCount(hasRestart ? 1 : 0)

            await page.getByRole('button', { name: 'Changer de niveau' }).click()
            await expect(page.getByRole('heading', { name: 'Choisis ton niveau' })).toBeVisible()
            // Le mode personnalisé reste disponible sur l'écran des niveaux
            // des exercices posés (les tables n'en ont pas).
            await expect(page.getByRole('button', { name: /Mode personnalisé/ })).toHaveCount(hasRestart ? 1 : 0)
        }
    })
})
