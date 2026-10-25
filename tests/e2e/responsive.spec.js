import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel } from './helpers.js'

/**
 * Tests de mise en page : largeur de la zone de travail sur grand écran,
 * retour visuel des touches du pavé numérique et orientation portrait.
 */
test.describe('mise en page', () => {
    test('la zone de travail et le menu ne dépassent pas 1200 px sur grand écran', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 })
        await openHome(page)

        const main = await page.locator('main').boundingBox()
        expect(main.width).toBeLessThanOrEqual(1200)

        const menu = await page.locator('header > div').boundingBox()
        expect(menu.width).toBeLessThanOrEqual(1200)
    })

    test('la feuille à carreaux tient dans la carte sur téléphone', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const sheet = await page.locator('.paper').boundingBox()
        const card = await page.locator('section').boundingBox()
        expect(sheet.width).toBeLessThanOrEqual(card.width)
    })

    test('le pavé numérique donne un retour visuel à l’appui', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const key = page.getByRole('button', { name: '5', exact: true })
        await expect(key).not.toHaveClass(/key-press/)

        const box = await key.boundingBox()
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
        await page.mouse.down()
        await expect(key).toHaveClass(/key-press/)

        await page.mouse.up()
        await expect(key).not.toHaveClass(/key-press/)
    })

    test('invite à tourner l’appareil en paysage sur smartphone', async ({ page }) => {
        await page.setViewportSize({ width: 844, height: 390 })
        await openHome(page)

        await expect(page.getByTestId('rotate-hint')).toBeVisible()

        await page.setViewportSize({ width: 390, height: 844 })
        await expect(page.getByTestId('rotate-hint')).toBeHidden()
    })

    test('laisse la tablette en paysage (pas d’invite à tourner)', async ({ page }) => {
        await page.setViewportSize({ width: 1024, height: 768 })
        await openHome(page)

        await expect(page.getByTestId('rotate-hint')).toBeHidden()
    })

    test('aligne l’en-tête et la zone de travail', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 })
        await openHome(page)

        const header = await page.locator('header > div').boundingBox()
        const main = await page.locator('main').boundingBox()

        expect(header.x).toBeCloseTo(main.x, 0)
        expect(header.width).toBeCloseTo(main.width, 0)
    })

    test('donne une colonne de lecture de 940 px sur grand écran', async ({ page }) => {
        await page.setViewportSize({ width: 1920, height: 1080 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const card = await page.locator('section').boundingBox()
        const keypad = await page.getByTestId('keypad').boundingBox()

        // La carte (colonne de lecture) fait 940 px ; le pavé numérique
        // occupe toute la largeur utile de la carte (padding et contour
        // déduits).
        expect(card.width).toBeCloseTo(940, 0)
        expect(keypad.width).toBeGreaterThan(880)
        expect(keypad.width).toBeLessThanOrEqual(card.width)
    })

    test('donne la même largeur à la carte, au pavé numérique et aux CTA', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const card = await page.locator('section').boundingBox()
        const keypad = await page.getByTestId('keypad').boundingBox()
        const actions = await page.getByTestId('action-bar').boundingBox()

        // Le pavé et la barre d'actions partagent exactement la même largeur.
        expect(Math.abs(keypad.width - actions.width)).toBeLessThanOrEqual(1)
        // … et ils restent dans la carte.
        expect(keypad.width).toBeLessThanOrEqual(card.width)
        expect(keypad.x).toBeCloseTo(actions.x, 0)
    })

    test('réduit les libellés des boutons à l’icône sur téléphone', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const custom = page.getByRole('button', { name: 'Mode personnalisé', exact: true })
        await expect(custom).toBeVisible()
        const box = await custom.boundingBox()
        expect(box.width).toBeLessThan(70)

        // Le nom accessible est conservé (le libellé reste dans l'arbre).
        await expect(custom).toHaveAttribute('type', 'button')
    })

    test('affiche les libellés des boutons sur grand écran', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const custom = page.getByRole('button', { name: 'Mode personnalisé', exact: true })
        const box = await custom.boundingBox()
        expect(box.width).toBeGreaterThan(100)
    })

    test('affiche le libellé « Table » du CTA en grand écran et le masque sur téléphone', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const cta = page.getByRole('button', { name: 'Table de multiplication' })
        await expect(cta).toBeVisible()
        await expect(cta.getByText('Table', { exact: true })).toBeVisible()

        const wide = await cta.boundingBox()
        expect(wide.width).toBeGreaterThan(70)

        // Sur téléphone : icône seule, mais le nom accessible est conservé.
        await page.setViewportSize({ width: 390, height: 844 })
        const narrow = await cta.boundingBox()
        expect(narrow.width).toBeLessThan(70)
    })

    test('utilise la grille 3 × 3 pour la table de multiplication', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Divisions posées/)
        await chooseLevel(page)

        const cta = page.getByRole('button', { name: 'Table de multiplication' })
        const paths = cta.locator('path')
        // Cadre + colonnes + lignes (et non une croix de fermeture).
        await expect(paths).toHaveCount(3)
        await expect(paths.first()).toHaveAttribute('d', 'M3 4h18v15H3z')
        await expect(paths.first()).toHaveAttribute('stroke-width', '2.2')
    })
})
