/**
 * Helpers partagés par les tests E2E.
 *
 * Les sélecteurs s'appuient sur les libellés visibles des boutons : on les
 * cible par expression régulière pour tolérer les emojis et les apostrophes
 * typographiques. Les deux zones de texte passent par leurs `data-testid`
 * (`instruction`, `feedback`) : sans eux, un mot comme « Compare » apparaît
 * à plusieurs endroits (pastille d'étape, encadré méthode, message).
 */

/** Ouvre la page d’accueil. */
export async function openHome(page) {
    await page.goto('/')
    await page.getByRole('heading', { name: /Révisions CM1/ }).waitFor()
}

/** Clique sur un exercice depuis l’accueil (ouvre l’écran « Choisis ton niveau »). */
export async function openExercise(page, name) {
    await page.getByRole('button', { name }).click()
    await page.getByRole('heading', { name: 'Choisis ton niveau' }).waitFor()
}

/** Choisit un niveau sur l’écran « Choisis ton niveau » (CM1 par défaut). */
export async function chooseLevel(page, level = /Niveau CM1/) {
    await page.getByRole('button', { name: level }).click()
}

/** Clique sur « Mon exercice » ou « Mode personnalisé » puis remplit le formulaire. */
export async function openCustomExercise(page, values) {
    await page.getByRole('button', { name: /Mon exercice|Mode personnalisé/ }).click()
    for (const [id, value] of Object.entries(values)) {
        await page.locator(`#xm-${id}`).fill(String(value))
    }
    await page.getByRole('button', { name: /parti/ }).click()
}

/** Clique sur « Valider ». */
export async function validate(page) {
    await page.getByRole('button', { name: 'Valider' }).click()
}

/** Tape une suite de caractères au clavier physique (piloté par useKeypad). */
export async function typeAnswer(page, answer) {
    await page.keyboard.type(answer, { delay: 10 })
}

/** Score affiché dans l’en-tête. */
export function scorePill(page) {
    return page.locator('header').getByText(/points/)
}

/** Bouton « Accueil » de l’en-tête (et non celui de l’écran des niveaux). */
export function homeButton(page) {
    return page.getByRole('banner').getByRole('button', { name: /Accueil/ })
}

/** Encadré « consigne » de l’exercice. */
export function instruction(page) {
    return page.getByTestId('instruction')
}

/** Message de retour (succès / avertissement / erreur). */
export function feedback(page) {
    return page.getByTestId('feedback')
}

