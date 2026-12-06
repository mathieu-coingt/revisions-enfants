# AGENTS.md — Révisions

Site de révisions de maths pour enfants (cycle 3) : **SPA Vue 3 + Vite 8 + Tailwind v4**, 100 % côté client, sans back-end. Six exercices : additions, soustractions, multiplications et divisions posées, droite graduée, tables de multiplication. L'interface et les textes sont **en français**.

Ce fichier recense les conventions et les pièges propres au projet. Le [README](README.md) présente le produit ; le [CHANGELOG](CHANGELOG.md) trace les versions.

## Commandes

Node ≥ 22.12 requis ; version de développement dans `.nvmrc` (LTS 26).

```bash
npm install
npm run dev        # Vite sur http://localhost:8000 (port 8000 strictPort)
npm run build      # build statique → dist/
npm run preview    # sert dist/ sur :8000 (même port que dev : pas les deux à la fois)
npm test           # unitaires (vitest) puis E2E (playwright)
```

- Tailwind v4 passe par le plugin Vite : pas de `tailwind.config.js` ni de watcher CSS. Une classe construite par concaténation n'est **pas** détectée → l'écrire en littéral.
- Déploiement Vercel (`vercel.json`) : `installCommand` doit rester **`npm install`** (pas `npm ci`) — le lockfile généré sur macOS n'a pas le sous-arbre optionnel `wasm32-wasi` de `@tailwindcss/oxide`, donc `npm ci` échoue sur Linux.
- `vercel.json` sert `/assets/*` (noms hachés) en cache immutable : ne jamais étendre cette règle à `index.html`, `sw.js` ni `version.json`, qui doivent rester revalidés (mises à jour de la PWA).

## Tests

```
tests/unit/   vitest (jsdom)         logique pure, modules d'état, composants
tests/e2e/    playwright (chromium)  parcours réels ; helpers dans tests/e2e/helpers.js
```

Scripts : `test:unit`, `test:unit:watch`, `test:unit:coverage`, `test:e2e`, `test:e2e:headed`, `test:e2e:ui`, `test:e2e:report`. Prérequis E2E : `npx playwright install chromium` (une fois).

**Unitaires** : importer la fonction pure (`logic.js`) ou les actions exportées de `state.js` — pas besoin de monter un composant. Pour un composant : `@vue/test-utils` (`mount`) avec `global.stubs: { teleport: true }` pour les modales.

**E2E** — pièges à connaître :
- Playwright lance lui-même `npm run dev` et **réutilise** un serveur déjà présent sur :8000. Un vieux `vite preview` fait échouer tous les tests par timeout → `lsof -nP -iTCP:8000 -sTCP:LISTEN` puis tuer le processus. Même piège côté navigateur avec un service worker enregistré en mode preview.
- L'écran « Choisis ton niveau » précède chaque exercice. Facile / Moyen / Difficile tirent des nombres **aléatoires** : pour un test déterministe, passer par « Mode personnalisé » (champs `#xm-<id>`, bouton « C’est parti ! »).
- On cible la consigne et le retour par `data-testid="instruction"` / `"feedback"` (le bloc de statut des tables : `status`). `getByText(/Compare/)` seul provoque des *strict mode violations*. Autres testids : `keypad`, `action-bar`, `confetti`, `rotate-hint`, `home-logo`, `theme-toggle`, et pour les tables `tables-timer|score|question|entry|mistakes|recap|recap-row|recap-answer|verdict`.
- `getByRole({ name })` matche par sous-chaîne, insensible à la casse : « Passer » matche aussi « Passer en mode sombre » → utiliser `{ name: 'Passer', exact: true }`.
- Le séparateur de milliers est une **espace fine insécable** (U+202F) : matcher `/5\s034/`, pas `/5034/`.
- Le score est persisté (`localStorage`, `revisions-enfants:score`) : il survit à `page.reload()` ; chaque test a un contexte neuf.
- Un `page.reload()` est bloqué par la confirmation `beforeunload` en plein exercice : déclencher `location.reload()` via `page.evaluate` et écouter `page.on('dialog')`.
- Captures Playwright MCP : à ranger dans `.ui-screenshots/` (gitignoré).

## Architecture

```
index.html              point d'entrée Vite (scripts inline : thème et --app-h, avant le 1er rendu)
public/                 fichiers servis tels quels : favicons, site.webmanifest, sw.js (pas de code applicatif)
scripts/                generate-favicons.mjs (ne pas éditer les PNG à la main)
src/
  main.js, App.vue      App = AppHeader + <main> + une vue selon appState.view (v-if)
  styles/main.css       Tailwind, variables, thème sombre, classes dédiées
  styles/paper.css      feuille à carreaux (.paper .wrow .cell .cin .slot…)
  lib/                  format, number, random, score, levels, theme, confetti, paper, useKeypad,
                        useViewport, leaveGuard, pwa, update, version
  stores/app.js         appState { view, target, score } + goTo, openLevelChoice, addScore, resetScore
  components/           briques génériques (voir ci-dessous)
  exercises/registry.js catalogue des exercices (titre, icône, sections, niveaux, formulaire perso)
  exercises/<nom>/      logic.js (pur) + state.js (état) + custom.js (formulaire perso) + <Nom>View.vue
```

### Règles à ne pas contourner

- **L'état d'un exercice vit dans `state.js` (module), pas dans le composant** : on peut quitter un exercice et le retrouver intact. Le composant est un template qui importe `* as exo from './state'`.
- **La logique de calcul est dans `logic.js`** : fonctions pures sans DOM (`buildPaper`, `buildInstruction`, `generateSteps`…).
- **Pas de duplication d'UI** : barre d'outils, pavé, consigne, modale, bandeau « La méthode » existent déjà en composants génériques (`ExerciseCard`, `ExerciseToolbar`, `StatusBox`, `InstructionBox`, `FeedbackBox`, `Keypad`, `ActionBar`, `MethodBox`, `FormModal`, `ConfirmModal`, `TableModal`…). Toute action destructive passe par `ConfirmModal`.
- **Navigation** : `appState.view` ∈ `home|modes|division|ruler|subs|add|mul|tables`, changée par `goTo()`. Pas de bus d'événements : les exercices s'appellent par import direct. La division et la droite graduée ouvrent la soustraction via `subtraction.startTask({ source, a, b, dp })` et reprennent par `resumeFromSubs()`.
- **Le niveau vient toujours de l'écran « Choisis ton niveau »** (`ModeSelectionView`, piloté par `registry.js`), jamais tiré au hasard. Chaque `state.js` expose `startLevel(level)` et `startCustom(values)` ; « Nouveau … » rejoue le niveau de la session.
- **Écran de préparation multi-sections** (tables) : `sections` du registry ; l'`id` de chaque section doit correspondre au nom attendu par `state.js` (`mode`, `table`), sinon la sélection est ignorée.
- **Formulaires perso** : champs vides (`value: ''`) avec `placeholder` ; validateurs qui renvoient « Remplis tous les champs. » ; titre « Créer ta … ». Les nombres se lisent avec `lib/number.js` (`parseInteger`, `parseDecimal`), **jamais `parseInt` / `parseFloat`** nus (`parseInt('5 321')` donne 5 sans erreur).
- **Feuille à carreaux** : `PaperSheet` + `PaperRow`, une ligne = items `{ col, text, hl, down, w, shift, input }` (+ `ul: [début, fin]`), champ de saisie via le slot `#input`. Largeur des cases : `availablePaperWidth()` dans `lib/paper.js`.
- **Saisie clavier** : dans la division `keyIn()` **ajoute** le chiffre ; ailleurs (soustraction, addition, multiplication) il **remplace** (un chiffre à la fois).

## Interface

- **Tous les boutons passent par `ActionButton`** (variantes `primary|success|warning|danger|rose|sky|teal|purple|brand|neutral|soft-*|keypad|validate`, tailles `xs|sm|md|lg|tile|card|cell|home|key|logo`) ; il porte `btn-press` (retour tactile). `danger` = rose profond (« Annuler »), `rose` = rose vif réservé aux CTA ; `purple` est réservé au « Mode personnalisé » ; « Valider » = variante `validate` (vert).
- **Aucun emoji** : icônes SVG via `IconGlyph` (catalogue `GLYPHS`, trait `currentColor`, `aria-hidden` → jamais dans le nom accessible). Un glyphe peut être composite (tableau de parties `{ d, fill, opacity, width }`, trait par défaut 2). L'icône de la table de multiplication est la **grille 3 × 3** (`table`), partout ; ne pas revenir à une croix (confondue avec « Fermer »).
- **Barre d'outils** (`ExerciseToolbar`) identique dans tous les exercices : « Nouveau/Nouvelle … » · « Recommencer » (absent des tables) · « Changer de niveau » (variante `primary`, un CTA). Le « Mode personnalisé » n'existe que sur l'écran des niveaux.
- **Libellés** : unique par vue (le bouton de succès « Encore une … » ≠ « Nouvelle … », sinon `getByRole` échoue en strict mode). Messages de retour (`FeedbackBox`) en `text-base`, préfixés d'une icône : coche (succès), croix (erreur), ampoule (indice) ; `msg.icon` impose une autre icône (ex. trophée).
- **Accueil** (`HomeView`, tableau `CARDS`) : 2 cartes par ligne, ordre imposé (testé) : additions, soustractions, multiplications, tables, divisions, droites graduées. Couleurs : division indigo, droite émeraude, soustraction ambre, addition ciel (`sky`), multiplication sarcelle (`teal`), tables rose.
- **Mode sombre** : `data-theme="light|dark"` sur `<html>`, posé par un script inline avant le rendu (préférence mémorisée, clé `revisions-enfants:theme`). Les styles sombres sont dans `main.css` sous `:root[data-theme="dark"] …` et ne surchargent qu'une **liste fermée** de classes Tailwind : **toute nouvelle classe de couleur doit recevoir sa règle sombre**, sinon elle reste claire sur fond sombre.
- **Cartes** : contour `border-[var(--card-border)]` (jamais `border-indigo-100`, invisible sur le fond clair). Les modales passent leur bordure par la prop `panel-class`.
- **Confettis** : couche globale (`ConfettiBurst` monté une fois dans `App.vue`) déclenchée par `fireConfetti()` (`lib/confetti.js`) à la réussite ; jamais de canvas par exercice. Conserver `disableForReducedMotion`. Une soustraction ouverte depuis la division ou la droite (`state.ret`) ne fête pas : c'est l'exercice parent qui le fait.

### Mise en page

- **La page ne défile pas, c'est `main` qui défile.** `#app` a la hauteur visible (`var(--app-h)`, calculée en JS depuis `visualViewport` dans `index.html`) ; ne jamais remettre `min-h-screen`/`100vh` dessus. `main` a `min-h-0 overflow-y-auto` (indispensable). En-tête et pied de page (numéro de version) restent toujours visibles ; les marges « safe area » sont sur `#app`, pas sur `<html>`. L'en-tête garde `relative z-10` (son ombre passe au-dessus du contenu).
- **Largeurs** : zone de travail ≤ 1 200 px ; **une seule colonne de lecture de 940 px**, définie par la variable CSS `--col` (et `READING_COLUMN` dans `lib/paper.js`, à garder synchronisé). Cartes, consigne, retour, méthode, pavé, barre d'actions : `max-w-[var(--col)] mx-auto`.
- **Responsive** : `.label-compact` masque le libellé d'un bouton sous 640 px en gardant le nom accessible ; cibles tactiles ≥ 40 px ; téléphone en portrait uniquement (invite de rotation en paysage) ; tablettes supportées dans les deux orientations.

## Exercices

| Exercice | Niveaux (points) | Particularités |
| --- | --- | --- |
| Addition (`add`) | Facile 5 · Moyen 10 · Difficile 15 | Par colonne ; Difficile = 3 nombres (retenue jusqu'à 2) |
| Soustraction (`subs`) | Facile 5 · Moyen 10 · Difficile 15 | Facile sans retenue, Moyen ≥ 1, Difficile ≥ 2 |
| Multiplication (`mul`) | Facile 10 · Moyen 15 · Difficile 20 | Une ligne de produit partiel par chiffre du multiplicateur, puis addition des lignes |
| Division (`division`) | Facile 10 · Moyen 15 · Difficile 20 | Diviseur de 2 chiffres maximum |
| Droite graduée (`ruler`) | Facile 5 · Moyen 10 · Difficile 15 | Entiers ≤ 100, ≤ 1 000, puis décimaux ou entiers jusqu'à 99 000 |
| Tables (`tables`) | Facile 10 · Moyen 15 · Difficile 20 | Partie chronométrée (voir plus bas) |

Mode personnalisé : **5 points**. Barème dans `lib/score.js` : `POINTS_BY_LEVEL` (perso 5, facile 10, moyen 15, difficile 20) et `POINTS_BY_EXERCISE` (prioritaire) ; ne jamais coder ces valeurs en dur → `pointsForLevel(niveau, exercice)`, `pointsGain(points)`. Le score est persisté (`revisions-enfants:score`) ; le clic sur la pastille de score ouvre une `ConfirmModal` de remise à zéro. Une soustraction lancée depuis un autre exercice ne donne pas de points, et chaque exercice ne score qu'une fois (`state.scored`).

**Posées (addition, soustraction, multiplication)** : déroulé case par case de droite à gauche ; l'erreur ne révèle pas le résultat. Dans la multiplication, le **0 de décalage** (case `zero`) est affiché en rouge, case de saisie comprise (`shift: true` → `.cell.shift` / `.cin.shift`) ; les nombres tirés n'ont pas de 0 au multiplicateur et le nombre du haut ne finit pas par 0.

**Division** : la saisie du « reste » est stockée **à l'envers** (unités d'abord) ; `checkStep()` l'inverse avant de comparer. Ne pas « simplifier » cet ordre.

**Droite graduée** :
- Les deux nombres affichés sont les extrémités de la droite (`K` intervalles) et la flèche est toujours sur un trait intérieur (`1 ≤ a ≤ K − 1`).
- Vocabulaire : on compte les **intervalles (espaces)**, jamais les « traits » (K intervalles = K + 1 traits) ; un « repère » est une position.
- Les décimales sont réservées au niveau Difficile et limitées aux petits nombres (fin de droite < 100). Aucun nombre au-delà de `RULER_MAX = 99000`.
- Comparaison par `matchesScaled(value, u, expected)` (écart < 1e-6), jamais via `Math.round`. Saisie limitée à 9 caractères (`MAX_ENTRY_LENGTH`).
- **L'indice ne donne jamais la réponse** : aucun nombre issu du calcul, seulement la méthode (un test vérifie `not.toMatch(/\d/)`).

**Tables de multiplication** :
- Facile 120 s, Moyen 90 s, Difficile 60 s ; objectif **100 points**, tout ou rien. Bonne réponse +10, mauvaise −5 (plancher 0), « Passer » −2 (bouton visible seulement après une erreur). Les valeurs viennent des constantes de `logic.js`, et les messages annoncent toujours les points.
- La table de N propose N × 2..10 (jamais ×1) et jamais deux fois la même multiplication d'affilée. La table de 10 n'est pas sélectionnable (`SELECTABLE_TABLES = [2..9]`) mais apparaît dans « Toutes les tables ».
- Après une erreur : pas d'avancement automatique, la bonne réponse n'est pas révélée, les erreurs s'affichent en rouge. Bonne réponse : animation `.bounce` puis avancement après 1 s. Objectif atteint : fin immédiate. Quitter = partie abandonnée.
- Pas de décalage de mise en page : `StatusBox` (hauteur fixe) remplace la consigne par le retour, et la zone des erreurs a une hauteur réservée.
- Chaque multiplication est journalisée avec toutes ses saisies (`state.attempts`, statuts `correct|wrong|skipped`) ; une ligne se termine toujours par un succès ou un passage. Helpers de `logic.js` : `rowStatus`, `hasError`, `isFirstTry`, `summarize`. Le récapitulatif utilise des classes dédiées (`recap-first|retry|skip`, `recap-answer-ok|ko|skip`) avec variantes sombres ; victoire en bleu, échec en rose clair, jamais de rose pour la victoire.

## PWA et hors-ligne

- `public/sw.js` : cache **versionné** (`revisions-enfants-v<version>`, placeholder `__APP_VERSION__` remplacé au build par le plugin `app-version` de `vite.config.js`). Précache obligatoire de la coquille (l'installation échoue plutôt que d'activer un cache incomplet), `skipWaiting()` + `clients.claim()`, purge des autres caches à l'activation, navigation réseau d'abord, assets cache d'abord.
- Lecture du cache **par son nom** (`caches.open(CACHE_NAME).match(...)`), jamais `caches.match()` global ; `ignoreVary: true` indispensable ; écritures sous `event.waitUntil`.
- L'app est un **bundle unique** : ne pas introduire d'`import()` dynamique sans revoir l'activation immédiate du service worker.
- `version.json` est écrit au build et exclu du cache ; au démarrage, `lib/update.js` recharge l'app si la version déployée diffère, et `watchForUpdate()` revérifie au retour au premier plan **uniquement sur la vue `home`** (jamais en plein exercice, ce qui perdrait la saisie).
- `guardExerciseLeave()` (`lib/leaveGuard.js`) demande une confirmation `beforeunload` dans les vues d'exercice.
- Test hors-ligne : contexte neuf, `ctx.setOffline(true)` puis `reload()` → accueil et exercice s'ouvrent sans requête en échec.

## Commits, changelog et release

- **Conventional Commits** : `type(scope): description` à l'impératif, titre ≤ 72 caractères.
- **Chaque commit s'accompagne d'une mise à jour de `CHANGELOG.md`** (format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), en français), dans le même commit ou, à défaut, le suivant. Les entrées vont dans `[Unreleased]`, sous `Added` / `Changed` / `Fixed` / `Removed` (titres en anglais, entrées en français).
- **Release** : vérifier `npm test` et `npm run build`, puis `npm version patch|minor|major --no-git-tag-version` (met à jour `package.json` et le lockfile) → renommer `[Unreleased]` en `[x.y.z] - AAAA-MM-JJ`, rouvrir une section `[Unreleased]` vide et mettre à jour les liens de comparaison → commit `chore(release): vX.Y.Z` → `git tag -a vX.Y.Z -m "…"` → `git push --follow-tags` (le push sur `main` déclenche le déploiement Vercel). `--no-git-tag-version` évite le commit automatique de npm, dont le message n'est pas au format Conventional Commits.
- La version est affichée en bas de page (`AppVersion.vue` ← `lib/version.js` ← `package.json`).
