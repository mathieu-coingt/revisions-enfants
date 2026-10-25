import { test, expect } from '@playwright/test'
import { openHome, scorePill, homeButton, feedback } from './helpers.js'

/**
 * Tests E2E de l'exercice « tables de multiplication ».
 *
 * On pilote l'exercice par le pavé numérique (boutons) et le clavier
 * physique. La multiplication proposée est lue dans `tables-question`
 * (« 7 × 4 = ») pour en déduire la bonne réponse.
 */

/** Ouvre l'écran de préparation des tables depuis l'accueil. */
async function openSetup(page) {
    await openHome(page)
    await page.getByRole('button', { name: /Tables de multiplication/ }).click()
    await page.getByRole('heading', { name: 'Prépare ta partie' }).waitFor()
}

/** Lance une partie (table unique ou toutes les tables, niveau donné). */
async function startGame(page, { table = null, level = /^Facile/ } = {}) {
    await openSetup(page)
    if (table) {
        await page.getByRole('button', { name: /Une seule table/ }).click()
        await page.getByRole('button', { name: new RegExp(`^Table du ${table}$`) }).click()
    }
    await page.getByRole('button', { name: level }).click()
    await page.getByTestId('tables-question').waitFor()
}

/** Lit la multiplication proposée et renvoie son résultat. */
async function currentProduct(page) {
    const text = await page.getByTestId('tables-question').innerText()
    const match = text.match(/(\d+)\s*×\s*(\d+)/)
    expect(match, `multiplication illisible : « ${text} »`).not.toBeNull()
    return Number(match[1]) * Number(match[2])
}

/** Saisit une réponse au clavier physique puis valide (Entrée). */
async function answer(page, value) {
    // Le focus ne doit pas être sur un bouton : « Entrée » y déclencherait
    // un clic au lieu de valider la réponse.
    await page.evaluate(() => document.activeElement?.blur())
    await page.keyboard.type(String(value), { delay: 10 })
    await page.keyboard.press('Enter')
}

/** Saisit une réponse au pavé numérique (boutons 0-9) puis valide. */
async function answerWithKeypad(page, value) {
    for (const digit of String(value)) {
        await page.getByRole('button', { name: digit, exact: true }).click()
    }
    await page.getByRole('button', { name: 'Valider' }).click()
}

test.describe('tables de multiplication — préparation', () => {
    test('affiche les choix de tables et de niveau', async ({ page }) => {
        await openSetup(page)

        await expect(page.getByRole('heading', { name: 'Prépare ta partie' })).toBeVisible()
        await expect(page.getByRole('heading', { name: /Choisis tes tables/ })).toBeVisible()
        await expect(page.getByRole('heading', { name: /Choisis ton niveau/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Toutes les tables/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /Une seule table/ })).toBeVisible()
    })

    test('révèle les tables disponibles après « Une seule table »', async ({ page }) => {
        await openSetup(page)

        await expect(page.getByRole('button', { name: /^Table du 7$/ })).toHaveCount(0)

        await page.getByRole('button', { name: /Une seule table/ }).click()

        await expect(page.getByRole('button', { name: /^Table du 2$/ })).toBeVisible()
        await expect(page.getByRole('button', { name: /^Table du 9$/ })).toBeVisible()
        // La table de 10 est trop simple : elle n'est pas proposée ici.
        await expect(page.getByRole('button', { name: /^Table du 10$/ })).toHaveCount(0)
    })

    test('indique les points gagnables pour chaque niveau', async ({ page }) => {
        await openSetup(page)

        await expect(page.getByRole('button', { name: /^Facile/ })).toContainText('+10 points')
        await expect(page.getByRole('button', { name: /^Moyen/ })).toContainText('+15 points')
        await expect(page.getByRole('button', { name: /^Difficile/ })).toContainText('+20 points')
    })
})

test.describe('tables de multiplication — partie', () => {
    test('démarre une partie sur la table choisie', async ({ page }) => {
        await startGame(page, { table: 7, level: /^Facile/ })

        await expect(page.getByTestId('tables-question')).toHaveText(/^7 × \d+ =$/)
        await expect(page.getByTestId('tables-timer')).toContainText('2:00')
        await expect(page.getByTestId('tables-score')).toContainText('0 / 100 points')
        await expect(page.getByTestId('instruction')).toContainText('table de 7')
    })

    test('compte 10 points par bonne réponse', async ({ page }) => {
        await startGame(page, { table: 7 })

        const product = await currentProduct(page)
        await answer(page, product)

        await expect(feedback(page)).toContainText('Correct !')
        await expect(feedback(page)).toContainText('+10 points')
        await expect(page.getByTestId('tables-score')).toContainText('10 / 100 points')
    })

    test('mémorise les mauvaises réponses en rouge et propose de passer', async ({ page }) => {
        await startGame(page, { table: 7 })

        const product = await currentProduct(page)
        await answer(page, product + 1)

        await expect(feedback(page)).toContainText('-5 points')
        await expect(page.getByTestId('tables-mistakes')).toContainText(String(product + 1))
        // Le score ne descend jamais sous zéro.
        await expect(page.getByTestId('tables-score')).toContainText('0 / 100 points')
        // Le champ est vidé et l'enfant peut réessayer.
        await expect(page.getByTestId('tables-entry')).toHaveText('')
        // `exact: true` : l'aria-label du bouton de thème contient « Passer ».
        await expect(page.getByRole('button', { name: 'Passer', exact: true })).toBeVisible()

        await answer(page, product)
        await expect(page.getByTestId('tables-score')).toContainText('10 / 100 points')
        await expect(page.getByRole('button', { name: 'Passer', exact: true })).toHaveCount(0)
    })

    test('passe à la multiplication suivante', async ({ page }) => {
        await startGame(page, { table: 7 })

        const question = page.getByTestId('tables-question')
        const before = await question.innerText()
        const product = await currentProduct(page)

        await answer(page, product + 1)
        await page.getByRole('button', { name: 'Passer', exact: true }).click()

        await expect(question).not.toHaveText(before)
        await expect(page.getByTestId('tables-mistakes')).toHaveCount(0)
        await expect(page.getByTestId('tables-score')).toContainText('0 / 100 points')
    })

    test('retire 2 points quand on passe une multiplication', async ({ page }) => {
        await startGame(page, { table: 7 })

        const question = page.getByTestId('tables-question')
        // Une bonne réponse d'abord : 10 points.
        const first = await question.innerText()
        await answer(page, await currentProduct(page))
        await expect(question).not.toHaveText(first, { timeout: 4000 })
        await expect(page.getByTestId('tables-score')).toContainText('10 / 100 points')

        // Puis une erreur (−5) et un passage (−2) : 10 → 5 → 3.
        await answer(page, (await currentProduct(page)) + 1)
        await expect(page.getByTestId('tables-score')).toContainText('5 / 100 points')
        await page.getByRole('button', { name: 'Passer', exact: true }).click()

        await expect(page.getByTestId('tables-score')).toContainText('3 / 100 points')
    })

    test('ne décale pas l’écran quand le message de retour apparaît', async ({ page }) => {
        await startGame(page, { table: 7 })

        const keypad = page.getByTestId('keypad')
        const before = await keypad.boundingBox()

        const product = await currentProduct(page)
        await answer(page, product + 1)

        // Le message remplace la consigne (même bloc) et les pastilles rouges
        // occupent une place réservée : le pavé numérique ne bouge pas.
        await expect(feedback(page)).toContainText('-5 points')
        const after = await keypad.boundingBox()
        expect(after.y).toBeCloseTo(before.y, 0)
    })

    test('réinitialise le bloc de statut à la multiplication suivante', async ({ page }) => {
        await startGame(page, { table: 7 })

        const product = await currentProduct(page)
        await answer(page, product)
        await expect(feedback(page)).toContainText('Correct !')

        // La multiplication suivante arrive toute seule : le bloc de statut
        // repart de la consigne.
        await expect(page.getByTestId('instruction')).toContainText('table de 7', { timeout: 4000 })
    })

    test('masque le libellé « Passer » sur téléphone', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await startGame(page, { table: 7 })

        const product = await currentProduct(page)
        await answer(page, product + 1)

        const passer = page.getByRole('button', { name: 'Passer', exact: true })
        await expect(passer).toBeVisible()
        const box = await passer.boundingBox()
        // Icône seule : le texte est masqué (mais reste dans le nom accessible).
        expect(box.width).toBeLessThan(100)
    })

    test('ne propose jamais deux fois la même multiplication', async ({ page }) => {
        await startGame(page, { table: 7 })

        const question = page.getByTestId('tables-question')
        let previous = await question.innerText()
        for (let i = 0; i < 4; i++) {
            await answer(page, await currentProduct(page))
            await expect(question).not.toHaveText(previous, { timeout: 4000 })
            const current = await question.innerText()
            expect(current).not.toBe(previous)
            previous = current
        }
    })
})

test.describe('tables de multiplication — fin de partie', () => {
    test('gagne la partie à 100 points et affiche le récapitulatif', async ({ page }) => {
        test.setTimeout(60_000)
        await startGame(page, { table: 7 })

        const question = page.getByTestId('tables-question')
        for (let i = 0; i < 10; i++) {
            const text = await question.innerText()
            await answer(page, await currentProduct(page))
            if (i < 9) {
                await expect(question).not.toHaveText(text, { timeout: 4000 })
            }
        }

        await expect(page.getByTestId('tables-verdict')).toContainText('Bravo ! Objectif atteint !')
        await expect(page.getByTestId('tables-verdict')).toContainText('100 points sur 100')
        await expect(page.getByTestId('tables-recap').locator('li')).toHaveCount(10)
        // Les points gagnés rejoignent le score global.
        await expect(scorePill(page)).toContainText('10')
    })

    test('permet de rejouer une partie après le récapitulatif', async ({ page }) => {
        test.setTimeout(60_000)
        await startGame(page, { table: 7 })

        const question = page.getByTestId('tables-question')
        for (let i = 0; i < 10; i++) {
            const text = await question.innerText()
            await answer(page, await currentProduct(page))
            if (i < 9) {
                await expect(question).not.toHaveText(text, { timeout: 4000 })
            }
        }

        await page.getByRole('button', { name: /Encore une partie/ }).click()

        await expect(page.getByTestId('tables-question')).toHaveText(/^7 × \d+ =$/)
        await expect(page.getByTestId('tables-score')).toContainText('0 / 100 points')
        await expect(page.getByTestId('tables-timer')).toHaveText(/^\s*(2:00|1:5\d)$/)
    })

    test('abandonne la partie quand on revient à l’accueil', async ({ page }) => {
        await startGame(page, { table: 7 })

        await answer(page, (await currentProduct(page)) + 1)
        await homeButton(page).click()

        await expect(page.getByRole('heading', { name: 'Révisions' })).toBeVisible()
        // Aucune point créditée pour une partie abandonnée.
        await expect(scorePill(page)).toContainText('0')
    })
})

test.describe('tables de multiplication — saisie au pavé numérique', () => {
    test('accepte une réponse saisie au pavé', async ({ page }) => {
        await startGame(page, { table: 7 })

        const product = await currentProduct(page)
        await answerWithKeypad(page, product)

        await expect(feedback(page)).toContainText('Correct !')
        await expect(page.getByTestId('tables-score')).toContainText('10 / 100 points')
    })
})
