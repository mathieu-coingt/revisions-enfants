import { test, expect } from '@playwright/test'
import { openHome, validate, typeAnswer } from './helpers.js'

/**
 * Félicitations : à chaque réussite, des confettis sautent.
 *
 * Le compteur `data-burst` du `<canvas>` de confettis (`ConfettiBurst`) est
 * incrémenté par `fireConfetti()` — c'est lui qu'on observe ici.
 */

/** 846 ÷ 4 : quotient 211, reste 2. */
const STEPS = [
    { q: '2', p: '8', r: '0' },
    { q: '1', p: '4', r: '0' },
    { q: '1', p: '4', r: '2' },
]

const burst = (page) => page.getByTestId('confetti').getAttribute('data-burst')

test.describe('confettis de félicitations', () => {
    test.beforeEach(async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Divisions posées/ }).click()
        await page.getByRole('button', { name: /Mode personnalisé/ }).click()
        await page.locator('#xm-dividend').fill('846')
        await page.locator('#xm-divisor').fill('4')
        await page.getByRole('button', { name: /parti/ }).click()
    })

    test('le canvas de confettis est présent et inerte', async ({ page }) => {
        const canvas = page.getByTestId('confetti')
        await expect(canvas).toBeAttached()
        await expect(canvas).toHaveAttribute('aria-hidden', 'true')
        // Aucun confetti au départ.
        await expect(canvas).toHaveAttribute('data-burst', '0')
    })

    test('déclenche une salve quand la division est réussie', async ({ page }) => {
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

        await expect(page.getByTestId('confetti')).toHaveAttribute('data-burst', '1')
    })

    test('ne déclenche rien sur une mauvaise réponse', async ({ page }) => {
        await typeAnswer(page, '9')
        await validate(page)

        await expect(page.getByTestId('feedback')).toContainText('Trop grand')
        await expect(page.getByTestId('confetti')).toHaveAttribute('data-burst', '0')
    })
})
