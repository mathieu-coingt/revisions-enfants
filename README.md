<div align="center">

# Révisions

**Révisions de maths pour le CM1 / CM2**

[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883.svg)
![Vite 8](https://img.shields.io/badge/Vite-8-646cff.svg)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38bdf8.svg)

[Démo en ligne](https://revisions-enfants.vercel.app) · [Changelog](CHANGELOG.md)

</div>

> [!IMPORTANT]
> **Projet purement personnel, destiné à mes propres enfants.**
> Aucune contribution (issue, pull request, discussion) ne sera lue ni acceptée. Le code est public à titre d'information ; vous pouvez le forker et l'adapter librement selon la [licence MIT](LICENSE).

## Présentation

Site statique de révisions de mathématiques pour les élèves de **CM1 / CM2** : additions, soustractions, multiplications et divisions posées, droite graduée et tables de multiplication.

Application **100 % client-side** (SPA **Vue 3 + Vite 8 + Tailwind v4**) : aucun back-end, toutes les données (score) restent dans le `localStorage` du navigateur.


## Fonctionnalités

| Exercice | Description |
| --- | --- |
| **Additions posées** | Calcul posé par colonne, avec retenues (jusqu'à 3 nombres au niveau Difficile) |
| **Soustractions posées** | Soustraction avec retenues, ligne de résultat |
| **Multiplications posées** | Une ligne de produit partiel par chiffre du multiplicateur (0 de décalage en rouge), puis addition des lignes |
| **Tables de multiplication** | Partie chronométrée, objectif 100 points |
| **Divisions posées** | Calcul posé guidé, étape par étape, avec report des restes |
| **Droites graduées** | Lecture d'une graduation repérée par une flèche (entiers, puis décimaux) |

Chaque exercice a trois niveaux : **Facile**, **Moyen**, **Difficile**.

- **Choix du niveau** : écran « Choisis ton niveau » avant chaque exercice (jamais de tirage aléatoire du niveau) ; l'exercice courant est rappelé en haut de l'écran et chaque niveau affiche les points qu'il rapporte (ex. « +10 points »).
- **Mode personnalisé** : « mon exercice » — on saisit ses propres nombres et la nouvelle consigne conserve la forme du calcul personnalisé.
- **La méthode** : bandeau qui rappelle la méthode étape par étape.
- **Score** : barème par niveau — points selon le niveau et l'exercice (Facile / Moyen / Difficile), **mode personnalisé = 5 points** (annoncé dans le message de réussite). Persisté dans le `localStorage` (clé `revisions-enfants:score`), réinitialisable depuis l'en-tête.
- **Confettis** : une salve de félicitations à chaque exercice réussi (désactivée si l'utilisateur a demandé moins d'animations).
- **Clavier** : pavé numérique tactile + saisie clavier (chiffres, `⌫`, `Entrée`).
- **Mode sombre** : suit la préférence système par défaut ; le bouton lune / soleil de l'en-tête bascule le thème (mémorisé dans le `localStorage`, clé `revisions-enfants:theme`).
- **Refresh protégé** : recharger la page (ou fermer l'onglet) en plein exercice demande confirmation au navigateur ; l'accueil et le choix du niveau rechargent librement.
- **Responsive** : utilisable sur mobile, tablette et desktop.

## Prérequis

- **Node.js ≥ 22.12** (requis par Vite 8) ; la version de développement est la LTS 26 (`.nvmrc`)
- npm

## Installation

```bash
npm install
```

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | serveur de développement Vite (HMR) sur <http://localhost:8000> |
| `npm run build` | build statique → `dist/` |
| `npm run preview` | sert `dist/` sur <http://localhost:8000> (à ne pas lancer en même temps que `dev`) |
| `npm test` | tests unitaires (vitest) **puis** tests E2E (playwright) |

> `npm run dev` et `npm run preview` utilisent le port 8000 (`strictPort`) : un seul à la fois.

## Tests

```
tests/unit/     vitest (jsdom)  — logique pure, modules d'état, composants
tests/e2e/       playwright (chromium) — parcours réels dans le navigateur
```

| Script | Effet |
| --- | --- |
| `npm run test:unit` | tests unitaires |
| `npm run test:unit:watch` | tests unitaires en mode watch |
| `npm run test:unit:coverage` | tests unitaires + rapport de couverture v8 (`coverage/`) |
| `npm run test:e2e` | tests E2E (headless) |
| `npm run test:e2e:headed` | tests E2E en navigateur visible |
| `npm run test:e2e:ui` | tests E2E en mode UI (interactif) |
| `npm run test:e2e:report` | ouvre le rapport HTML du dernier run |

- **Prérequis E2E** : `npx playwright install chromium` (une seule fois).
- Le serveur de test est lancé automatiquement par Playwright (`npm run dev` sur `:8000`) → ne pas lancer `dev` en parallèle.
- La suite complète (`npm test`) prend environ une minute.

## Architecture

```
index.html                 point d'entrée Vite (#app + polices Google)
src/
  main.js                  createApp + imports CSS
  App.vue                  AppHeader + <main> + une vue selon appState.view (v-if)
  styles/main.css          @import "tailwindcss" + variables + bloc mode sombre
  styles/paper.css         feuille à carreaux (.paper/.wrow/.cell/.cin/.slot…)
  lib/                     format, number, random, score, levels, theme, confetti, paper, useKeypad, useViewport, leaveGuard, pwa, update, version
  stores/app.js            appState { view, target, score } + goTo() / addScore() / resetScore()
  components/              briques génériques réutilisées (ActionButton, Keypad, PaperSheet, …)
  exercises/registry.js    catalogue des exercices (titre, icône, niveaux, formulaire perso)
  exercises/<nom>/         logic.js (PUR) + state.js (état) + custom.js (formulaire) + <Nom>View.vue
```

Principes structurants :

- **L'état d'un exercice vit dans `state.js`** (module), pas dans le composant : quitter un exercice puis y revenir le retrouve intact. Le composant est un pur template.
- **La logique de calcul est dans `logic.js`** (fonctions pures, sans DOM) : testable et réutilisable.
- **Composants génériques** : barres d'outils, pavés, consignes et modales ne sont jamais dupliqués.
- **Navigation par `appState.view`** (`home|modes|division|ruler|subs|add|mul|tables`) via `goTo()`, sans bus d'événements : les exercices s'appellent par import direct.
- **Chaîne inter-exercices** : la division et la droite graduée peuvent ouvrir la soustraction ; le retour se fait via `resumeFromSubs()`.

Les conventions détaillées (interface, tests, PWA, release) sont dans [AGENTS.md](AGENTS.md).

## Déploiement

Le déploiement est assuré par **Vercel** (`vercel.json`) :

```json
{
  "framework": null,
  "installCommand": "npm install",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

Les fichiers de `/assets/` portent un hash dans leur nom : ils sont servis avec un cache immutable d'un an. `index.html` et `sw.js` gardent le cache par défaut de Vercel (revalidation), indispensable aux mises à jour.

> `npm install` et non `npm ci` : le `package-lock.json` ne contient pas les
> dépendances optionnelles `wasm32-wasi` (sous-arbre de `@tailwindcss/oxide`),
> que l'arbre Linux de npm attend → `npm ci` échoue en EUSAGE sur Vercel.

Il suffit de relier le dépôt GitHub au projet Vercel : chaque push sur la branche de production déclenche le build et la mise en ligne.

## Installer comme application (PWA)

Le site est une **PWA** : il peut être installé sur une tablette et fonctionne **hors-ligne** (un service worker précharge l'interface et les icônes).

- **iPad / iPhone** : ouvrir le site dans **Safari** → bouton *Partage* → **« Sur l'écran d'accueil »**.
- **Android / Chrome** : ouvrir le site → menu ⋮ → **« Installer l'application »** (ou la bannière « Ajouter à l'écran d'accueil »).
- En mode installé, l'app s'ouvre en plein écran, sans barre de navigateur, et démarre même sans réseau.
- Les icônes et le manifeste sont générés par `node scripts/generate-favicons.mjs` (source dans `scripts/`, sortie dans `public/`).

> Mises à jour : le service worker s'active immédiatement et l'app se recharge d'elle-même quand une nouvelle version est détectée (au démarrage, et au retour au premier plan depuis l'accueil — jamais en plein exercice).

## Version & release

- La version vit dans `package.json` et est affichée discrètement en bas de page (`src/lib/version.js` → `AppVersion.vue`). L'historique des versions est dans le [CHANGELOG](CHANGELOG.md) (format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)).
- Cycle de release :

```bash
npm test && npm run build
npm version patch|minor|major --no-git-tag-version   # bump package.json + lockfile
# CHANGELOG.md : [Unreleased] → [x.y.z] - AAAA-MM-JJ, puis commit « chore(release): vX.Y.Z »
git tag -a vX.Y.Z -m "…"
git push --follow-tags                                # le push déclenche le déploiement Vercel
```

## Licence

Distribué sous [licence MIT](LICENSE) © 2026 Mathieu Coingt.

Projet personnel : voir [CONTRIBUTING.md](CONTRIBUTING.md) — aucune contribution n'est acceptée.
