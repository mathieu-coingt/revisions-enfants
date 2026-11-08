import { test, expect } from '@playwright/test'
import { openHome, openExercise, chooseLevel } from './helpers.js'

/** Recharge la page et renvoie le type des boîtes de dialogue rencontrées. */
async function reloadCollectingDialogs(page, { accept }) {
    const dialogs = []
    page.on('dialog', async (dialog) => {
        dialogs.push(dialog.type())
        if (accept) await dialog.accept()
        else await dialog.dismiss()
    })
    // `page.reload()` reste en attente quand le rechargement est refusé :
    // on le déclenche depuis la page, puis on laisse le temps à la boîte d'apparaître.
    await page.evaluate(() => { setTimeout(() => location.reload(), 0) })
    await page.waitForTimeout(500)
    return dialogs
}

test.describe('Garde contre le rechargement', () => {
    test('demande confirmation et reste dans l’exercice si on refuse', async ({ page }) => {
        await openHome(page)
        await openExercise(page, /Addition/)
        await chooseLevel(page)
        await expect(page.getByTestId('instruction')).toBeVisible()

        const dialogs = await reloadCollectingDialogs(page, { accept: false })

        expect(dialogs).toEqual(['beforeunload'])
        await expect(page.getByTestId('instruction')).toBeVisible()
    })

    test('recharge sans confirmation sur l’accueil', async ({ page }) => {
        await openHome(page)
        await page.getByRole('button', { name: /Addition/ }).hover()
        await page.locator('body').click()

        const dialogs = await reloadCollectingDialogs(page, { accept: true })

        expect(dialogs).toEqual([])
        await expect(page.getByRole('heading', { name: /^Révisions$/ })).toBeVisible()
    })
})
