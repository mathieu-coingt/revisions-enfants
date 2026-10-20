import { version } from '../../package.json'

/**
 * Version de l'application, lue dans `package.json`.
 * Affichée discrètement en bas de la page : elle évolue à chaque release
 * (bump de la version dans `package.json` → `npm version patch|minor|major`).
 */
export const APP_VERSION = version
