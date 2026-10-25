# AGENTS.md — Révisions (CM1-CM2)

Site statique pour enfants (révisions de maths CM1/CM2). **SPA Vue 3 + Vite 8 + Tailwind v4**, 100 % client-side, 3 exercices (division posée, droite graduée, soustraction posée).

## Commandes

```bash
npm install          # deps : vue 3.5, vite 8, @vitejs/plugin-vue 6, tailwindcss 4.3 + @tailwindcss/vite
npm run dev          # Vite HMR sur http://localhost:8000 (port 8000 strictPort)
npm run build        # build statique → dist/
npm run preview      # sert dist/ sur :8000 (même port que dev → pas les deux en même temps)
npm test             # unitaires (vitest) puis E2E (playwright)
```

- Tailwind v4 tourne via le plugin Vite (`@tailwindcss/vite`) : pas de watcher CSS séparé, pas de `tailwind.config.js`.
- Déploiement : `vercel.json` (`framework: null`, `buildCommand: npm run build`, `outputDirectory: dist`). L'ancien `publish.sh` (création de repo GitHub) a été supprimé.

## Tests

```
tests/unit/          vitest  (jsdom)  — logique pure + state.js + composants
tests/e2e/            playwright (chromium) — parcours réels dans le navigateur
```

| Script | Effet |
| --- | --- |
| `npm test` | unitaires + E2E (le plus simple) |
| `npm run test:unit` / `test:unit:watch` / `test:unit:coverage` | vitest seul (couverture v8 → `coverage/`) |
| `npm run test:e2e` / `test:e2e:headed` / `test:e2e:ui` | playwright seul (headless / headful / mode UI) |
| `npm run test:e2e:report` | ouvre le rapport HTML du dernier run |

- **Prérequis E2E** : `npx playwright install chromium` (une seule fois). Le serveur de test est lancé par Playwright (`npm run dev` sur :8000, `reuseExistingServer` hors CI) → ne pas lancer `dev` en parallèle.
- Configs : `vitest.config.js` (include `tests/unit/**/*.spec.js`, env jsdom) et `playwright.config.js` (baseURL `http://localhost:8000`, `testDir: tests/e2e`).
- **État actuel** : 139 tests unitaires + 28 E2E, tous verts (`npm test` ≈ 12 s).
- **Écrire un test unitaire** : importer la fonction pure (`logic.js`) ou le module d'état (`state.js`) et appeler les actions exportées — aucun montage de composant requis. Pour un composant, utiliser `@vue/test-utils` (`mount`) et `global.stubs: { teleport: true }` pour `FormModal` / `ConfirmModal` (ils passent par `ModalShell`).
- **Écrire un test E2E** : passer par `tests/e2e/helpers.js` (`openHome`, `openExercise`, `chooseLevel`, `openCustomExercise`, `validate`, `typeAnswer`, `scorePill`, `homeButton`, `instruction`, `feedback`). On pilote l'UI par les libellés visibles ; la consigne et le message de retour se ciblent via `data-testid="instruction"` / `data-testid="feedback"` — **ne pas** utiliser `getByText(/Compare/)` seul : le mot apparaît aussi dans la pastille d'étape et l'encadré méthode → *strict mode violation*.
- Le séparateur de milliers est une **espace fine insécable** (U+202F) : matcher `/5\s034/`, pas `/5034/`.
- `getByRole({ name })` matche par **sous-chaîne** insensible à la casse : `name: 'Valider'` matche « Valider », `name: 'Mode personnalisé'` matche « Mode personnalisé ». Les icônes SVG sont `aria-hidden` → elles n'entrent pas dans le nom accessible. En revanche `getByText(/Compare/)` est une recherche de *regex exacte* → peut matcher plusieurs éléments.
- L'écran « Choisis ton niveau » est **obligatoire** avant chaque exercice : depuis l'accueil, cliquer l'exercice puis un niveau (ou « Mode personnalisé »). Les niveaux CM1/CM2 tirent des nombres **aléatoires** → les tests E2E doivent passer par « Mode personnalisé » pour être déterministes (les champs sont viergs : les remplir avec `#xm-<id>`).
- **Le score est persisté** (`localStorage`, clé `revisions-enfants:score`) : un E2E qui fait `page.reload()` **conserve** les points (à écrire dans le test). Playwright crée un contexte neuf par test → le score repart à 0 d'un test à l'autre.
- Les champs de `FormModal` portent l'id `xm-<field.id>` ; son bouton de validation est « C’est parti ! » (les helpers le ciblent via `/parti/`).

## Architecture

```
index.html                point d'entrée Vite (#app + polices Google + balises PWA)
public/                   fichiers servis tels quels (favicons, site.webmanifest, sw.js)
scripts/                  generate-favicons.mjs (génération des icônes)
src/
  main.js                 createApp + imports CSS
  App.vue                 AppHeader + <main> + une vue selon appState.view (v-if)
  styles/main.css         @import "tailwindcss" + variables + bloc mode sombre
  styles/paper.css        feuille à carreaux (.paper/.wrow/.cell/.cin/.slot…)
  lib/format.js           formatNum() (formatage français, séparateur de milliers)
  lib/random.js           rnd(min, max)
  lib/useKeypad.js        useKeypad() — clavier mutualisé (chiffres/⌫/Entrée)
  lib/useViewport.js      useViewportWidth() — largeur de fenêtre réactive
  lib/paper.js            computeCellWidth() — taille d'une case
  lib/score.js            POINTS_BY_LEVEL + pointsForLevel() + pointsGain() — barème des points
  lib/version.js          APP_VERSION (version de package.json, affichée en pied de page)
  lib/pwa.js              registerServiceWorker() (service worker, prod uniquement)
  lib/theme.js            THEME_KEY + themeState + initTheme() + toggleTheme() — thème clair/sombre
  stores/app.js           appState { view, target, score } + goTo() + addScore() + openLevelChoice() + resetScore()
  components/             briques génériques réutilisées (voir ci-dessous)
  exercises/registry.js   catalogue des exercices (titre, icône, niveaux, formulaire perso, points d'entrée)
  exercises/<nom>/        logic.js (PUR) + state.js (état) + custom.js (formulaire) + <Nom>View.vue
```

Composants generics : `ActionButton`, `ActionBar`, `ExerciseToolbar`, `ExerciseCard`, `StepChips`, `InstructionBox`, `FeedbackBox`, `Keypad`, `MethodBox`, `ModalShell`, `FormModal`, `ConfirmModal`, `TableModal`, `PaperSheet`, `PaperRow`, `AppHeader`, `AppIcon`, `IconGlyph`, `AppVersion`, `ThemeToggle`, `HomeView`, `ModeSelectionView`.

### Règles (à ne pas contourner)

- **L'état d'un exercice vit dans `state.js` (module), pas dans le composant.** C'est ce qui permet de quitter un exercice (division → soustraction) et de le retrouver intact. Le composant est un pur template qui importe `* as division from './state'`.
- **La logique de calcul est dans `logic.js` (fonctions pures, sans DOM)** : `generateSteps`, `buildPaper`, `buildInstruction`… testables et réutilisables.
- **Composants génériques** : ne jamais dupliquer une barre d'outils, un pavé, une consigne ou une modale dans un exercice → réutiliser le composant existant.
- **Tous les boutons passent par `ActionButton`** (variantes `primary|success|warning|danger|neutral|soft-primary|soft-success|soft-warning|keypad|validate` ; tailles `xs|sm|md|lg|tile|card|key`). Aucune exception : plus aucun bouton en dehors d'`ActionButton`.
- **Le bouton « Valider » a sa propre couleur** : variante `validate` (vert `bg-emerald-600 hover:bg-emerald-700`, texte `text-lg`, `shadow-lg`) → il ressort parmi les autres boutons de l'exercice, tous en teinte douce (`soft-*`). Le fond est redéfini explicitement en mode sombre (`.btn-validate` dans `src/styles/main.css`) ; la variante s'utilise avec une taille `md` ou `lg`. Son icône est la coche **pleine sans cercle** (`check-solid`), plus visible que `circle-check`.
- **Aucun emoji dans l'interface** : les pictogrammes sont des **icônes SVG** via `IconGlyph` (`src/components/IconGlyph.vue`, trait `currentColor` → contraste garanti en clair et en sombre). Le catalogue de glyphes est dans la constante `GLYPHS` du composant ; les glyphes `dot` et `check-solid` sont **pleins** (`FILLED`), les autres sont des contours. Une icône n'apparaît **jamais** dans un nom accessible (SVG `aria-hidden`) → les libellés des boutons restent du texte simple.
- **Libellés et retours homogènes** : le mode personnalisé s'appelle toujours « Mode personnalisé » et utilise la variante `warning` (orange) — **identique** sur l'écran « Choisis ton niveau » et dans la barre d'outils d'un exercice. Le bouton de validation s'appelle « Valider ». Les messages de retour (`FeedbackBox`) sont en `text-lg font-bold` et **préfixés par une icône** : coche (succès, type `ok`), croix (erreur, types `warn`/`bad`), ampoule (indice, type `hint`). Un message peut imposer sa propre icône (`msg.icon`, ex. trophée pour le gain de points).
- **Libellés de boutons uniques dans une même vue** : le bouton de succès (« Encore une division / droite / soustraction ») ne doit pas reprendre le libellé du bouton « nouveau » de la barre d'outils (« Nouvelle division / droite / soustraction ») → sinon les tests E2E `getByRole({name})` tombent en erreur (strict mode : 2 éléments).
- **La feuille à carreaux passe par `PaperSheet` + `PaperRow`** : une ligne = liste d'items `{ col, text, hl, down, w, input }` (+ `ul: [début, fin]` pour le trait de séparation). Champ de saisie rendu via le slot `#input`. Division et soustraction partagent ce rendu.
- **Le bandeau « La méthode » est un pied de carte pleine largeur** : `MethodBox` se place dans le slot `#footer` de `ExerciseCard` (qui fournit la largeur jusqu'au contour de la carte via `-mx-5 -mb-5`). Pas de contour, fond `bg-indigo-100`, titre `text-lg font-bold` (+ icône boussole), étapes en `text-base` (la consigne est en `text-sm`).
- **Navigation** : `appState.view` ∈ `home|modes|division|ruler|subs`, changement via `goTo()`. Vues en `v-if` → une seule dans le DOM. Pas de bus d'événements : les exercices s'appellent par import direct (`subtraction.startTask(...)`, `division.resumeFromSubs()`).
- **Chaîne inter-exercices** : division *et* droite graduée ouvrent la soustraction via `subtraction.startTask({ source, a, b, dp })` (le champ `state.ret` mémorise l'origine) ; le retour se fait via `division.resumeFromSubs()` / `ruler.resumeFromSubs()`.
- **Score** : **barème par niveau** dans `src/lib/score.js` → `POINTS_BY_LEVEL = { cm1: 10, cm2: 15, perso: 5 }` ; un exercice réussi appelle `addScore(pointsForLevel(niveau))` et annonce le gain dans le message de retour (`pointsGain(points)` → « +15 points ! » (l'icône trophée est portée par le message, via `msg.icon`)). Le niveau se déduit de l'exercice : division → `state.mode` (`'custom'` ⇒ `perso`), droite graduée → `state.custom ? 'perso' : state.lv`, soustraction → `state.custom ? 'perso' : state.lv`. **Persisté dans le `localStorage`** (clé `revisions-enfants:score`) : le score survit au rechargement. Le score de l'en-tête est un **CTA** (bouton) : un clic ouvre une `ConfirmModal` (« Réinitialiser le score ? » → « Remettre à 0 » en vert / « Annuler » en rouge) qui appelle `resetScore()`. Toute action destructive passe par `ConfirmModal`. Une soustraction *lancée depuis un autre exercice* ne donne pas de points (`state.ret`), et la division ne score qu'une fois (`state.scored`).
- **Écran « Choisis ton niveau » générique** : `ModeSelectionView.vue` est piloté par `src/exercises/registry.js` (catalogue `EXERCISES`). L'accueil appelle `openLevelChoice('division' | 'ruler' | 'subs')` → `appState.target` + `goTo('modes')`. La vue lit `EXERCISES[appState.target]` (**titre** + **icône** de l'exercice, intro, niveaux CM1/CM2, formulaire perso) et affiche un bandeau `bg-indigo-100` avec l'icône et le titre de l'exercice — c'est le rappel de l'exercice courant. Chaque bouton de niveau affiche le **score gagnable** (pastille sombre `bg-slate-800 text-amber-300` + icône trophée : « +10 points » CM1, « +15 points » CM2, « +5 points » perso), calculé via `pointsForLevel(level.id)` de `src/lib/score.js` — ne jamais coder en dur ces valeurs. **Pas de bouton « Accueil » dans cet écran** (il est déjà dans l'en-tête). Chaque exercice expose dans son `state.js` deux points d'entrée : `startLevel(level)` (niveau choisi) et `startCustom(values)` (mon exercice).
- **Niveau choisi, jamais tiré au hasard** : le niveau vient toujours de l'écran « Choisis ton niveau » (`appState.target`). `division.newDivision()` rejoue `state.mode` ; `subtraction.newSubtraction()` et `ruler.newRuler()` rejouent le niveau de session (`sessionLv` dans `state.js`, posé par `startLevel()`). En mode « mon exercice », la nouvelle consigne conserve la **forme** du calcul personnalisé (même nombre de chiffres pour la division/soustraction, même droite avec flèche déplacée pour la droite graduée). Le badge suit `state.mode`/`state.lv`/`state.custom` → `CM1` | `CM2` | `Perso`.
- **Consigne et retour ont un `data-testid`** : `InstructionBox` → `data-testid="instruction"`, `FeedbackBox` → `data-testid="feedback"`. Ne pas les retirer (les tests E2E s'appuient dessus) et les dupliquer sur tout nouveau composant affichant une consigne ou un message.
- **En-tête (`AppHeader.vue`)** : à gauche l'icône de l'app (`<AppIcon>` — même dessin que `public/favicon.svg`) et le titre « Révisions » ; à droite, dans le même groupe : le bouton **Accueil** (icône `home`), le `ThemeToggle`, puis la pastille de score (CTA, icône trophée). Le `ThemeToggle` est un `ActionButton` avec `data-testid="theme-toggle"`, une icône SVG **lune** (mode clair) / **soleil** (mode sombre) et un `aria-label` qui annonce l'action (« Passer en mode sombre » / « Passer en mode clair »).

## Gotchas

- **Mode sombre** : le thème est piloté par l'attribut `data-theme="light|dark"` posé sur `<html>`. `src/lib/theme.js` (`initTheme()` / `toggleTheme()`) gère l'état (mémorisé dans `localStorage`, clé `revisions-enfants:theme` ; sinon préférence système via `matchMedia`), et un **script inline dans `index.html`** pose l'attribut avant le premier rendu (évite le flash blanc). Les styles sont dans `src/styles/main.css` sous les sélecteurs `:root[data-theme="dark"] …`. Seule une **liste fermée** de classes Tailwind est surchargée (`.bg-white`, `.bg-slate-100`, `.bg-indigo-50`, `.bg-indigo-50\/70`, `.bg-indigo-100`, `.hover\:bg-indigo-200:hover`, `.text-slate-700`, `.text-slate-600`, `.text-slate-500`, `.text-indigo-700`, `.text-indigo-600`, `input[type=number]`, `.btn-validate`) : **toute nouvelle classe utilisée dans un composant doit recevoir une règle explicite dans ce bloc**, sinon elle reste lisible en clair sur fond sombre. Le CSS de `main.css`/`paper.css` est hors couche Tailwind → il l'emporte sur les utilitaires.
- **Tailwind v4** : pas de `tailwind.config.js` (détection auto du contenu). Une classe construite par concaténation n'est **pas** détectée → l'écrire en littéral.
- **Contour des cartes** : le cadre des cartes (exercice, accueil, écran des niveaux) utilise `border-[var(--card-border)]`, la variable étant définie dans `src/styles/main.css` (clair : `#a5b4fc` / sombre : `#e0e7ff`). En mode clair, une bordure `border-indigo-100` se confondait avec le fond global `bg-indigo-50` → ne plus écrire `border-indigo-100` en dur sur une carte.
- **Division — saisie du « reste » stockée à l'envers** (unités d'abord) : `checkStep()` inverse la chaîne avant de comparer, l'affichage la remet à l'endroit. Ne pas « simplifier » cet ordre.
- **Droite graduée — la flèche est toujours sur un trait intérieur** : les deux nombres affichés sont aux extrémités de la droite tracée (`K = N` intervalles) et la flèche est sur un trait `1 ≤ a ≤ K − 1`. Le nombre à trouver est donc toujours dans l'intervalle entre les deux nombres donnés. Ne jamais replacer la flèche au-delà du 2ᵉ nombre (le repère intermédiaire `b` reste à 0).
- **Droite graduée — décimales réservées au CM2** : en CM1, `createRuler()` ne génère que des nombres **entiers** (`d = 0`, `u = 1`, pas de pas décimal) ; les droites à virgule (12,1 → 12,6) sont exclusivement du CM2. Ne pas réintroduire de branche décimale dans le cas `lv === 'cm1'`.
- **Droite graduée — vocabulaire : intervalles (espaces) vs repères (traits)** : ce qu'on **compte**, ce sont les **intervalles** (les espaces) entre les deux nombres ; les traits sont les **repères**. La consigne (`buildInstruction`), l'indice (`buildHint`), le bandeau « La méthode » et le message d'erreur de `state.js` doivent utiliser le même vocabulaire : « espaces / intervalles » pour ce qu'on compte, « repère » pour une position. Ne jamais demander de « compter les traits » : la droite porte K intervalles et K+1 traits, donc la réponse attendue est le **nombre d'espaces**, pas le nombre de traits.
- **Formulaires « mon exercice » viergs** : les champs de `customFields` ont `value: ''` (jamais de valeur pré-remplie) + un `placeholder` d'exemple. Les 3 validateurs renvoient « Remplis tous les champs. » si un champ est vide. `FormModal` supporte `field.placeholder`.
- **CTA des modales** : la confirmation et le formulaire « mon exercice » ont les mêmes boutons : **« Annuler » en rouge** (`danger`) avec l'icône **flèche retour** (`arrow-left`) et le bouton de validation **en vert** (`success`) avec l'icône **fusée** (`rocket`) pour « C'est parti ! », **coche** (`circle-check`) pour « Remettre à 0 ». Le bouton « Fermer » de `TableModal` porte l'icône `circle-x`.
- **Table de multiplication (`TableModal`)** : icône **grille 3 × 3** (`grid`) — plus parlante que le livre. Contenu : 3 lignes de 3 cellules (1 → 9), chaque cellule sur **deux lignes** (« 3 × 8 » puis « = 24 » en `text-2xl font-mono`), puis le **× 10 centré horizontalement** sous la grille. Le label « Table de X » est en `text-lg`.
- **L'indice ne donne jamais la réponse** : `buildHint` (et `showHint`) ne doit contenir **aucun nombre** issu du calcul (nombre d'intervalles, distance, valeur d'un intervalle) → uniquement la méthode (« avance d'un espace à la fois »). Un test unitaire vérifie `not.toMatch(/\d/)` sur les étapes numériques de la droite graduée.
- **Saisie clavier asymétrique** : dans la division `keyIn()` **ajoute** le chiffre (longueur limitée), dans la soustraction `keyIn()` **remplace** l'entrée (un seul chiffre à la fois).
- `useViewport.js` exporte `useViewportWidth` (pas `useViewport`).
- `public/` ne contient **que** les fichiers servis tels quels (favicons, `site.webmanifest`, `sw.js`) — pas de code applicatif. La racine du site est `index.html` (Vite).
- Favicons générés par script : `node scripts/generate-favicons.mjs` (rasterisation via Chromium/Playwright + assemblage du `.ico`) → ne pas éditer les PNG à la main.
- En Playwright MCP, la page peut servir une **réponse en cache** : forcer `cache-control: no-cache` avant de conclure.
- **Serveur périmé sur le port 8000** : Playwright réutilise le serveur déjà en écoute (`reuseExistingServer`) ; un vieux `vite preview` (qui sert `dist/`, pas les sources) fait alors échouer **tous** les E2E avec des timeouts. Avant de conclure à un bug : `lsof -nP -iTCP:8000 -sTCP:LISTEN` puis tuer le processus. Même piège côté navigateur : un **service worker** enregistré lors d'une visite en mode preview sert l'ancien bundle (vider les caches + `unregister()`).

## PWA (installable sur tablette, hors-ligne)

```
public/
  favicon.svg / .ico / favicon-{16,32,48}.png / apple-touch-icon.png
  icon-192.png / icon-512.png      icônes du manifeste (pleines, maskable)
  site.webmanifest                 name « Révisions », standalone, theme #6366f1
  sw.js                            service worker (portée /)
scripts/generate-favicons.mjs      génère tous les fichiers ci-dessus
src/lib/pwa.js                     registerServiceWorker() — enregistré seulement en production
```

- `src/main.js` appelle `registerServiceWorker()` (no-op hors production) ; l'enregistrement se fait sur l'événement `load` et échoue en silence (un `console.warn`).
- **Service worker** : le nom du cache est dérivé d'un **hash du contenu du SW** (FNV-1a) → pas de bump manuel à faire. Il précache la *coquille* (`/index.html` + les assets `/assets/…` trouvés dans le HTML + les icônes) ; navigation = réseau d'abord (secours : cache), assets = cache d'abord + revalidation. `activate` purge les anciens caches `revisions-enfants-*`.
- **Pas de `skipWaiting()`** : la nouvelle version du SW ne s'active qu'à la fermeture de l'app (sinon un client peut charger un asset purgé). Corollaire : après une modification du SW, fermer puis rouvrir l'app pour que la version se mette à jour.
- `caches.match(..., { ignoreVary: true })` est **indispensable** : le serveur renvoie `Vary: Accept-Encoding`, sans quoi JS/CSS échouent en `net::ERR_FAILED` hors-ligne.
- Tester le hors-ligne sur un **contexte neuf** (1re visite) : `ctx.setOffline(true)` puis `reload()` → l'accueil et un exercice doivent s'ouvrir, 0 requête en échec.

## Release & version

- La version vit dans `package.json` (`"version": "1.2.0"`) et est affichée discrètement **en bas à gauche** de la page par `AppVersion.vue` (→ `src/lib/version.js`, import nommé de `package.json` → seul le numéro est embarqué dans le bundle).
- Cycle de release : `npm version patch|minor|major` (met à jour `package.json` + `package-lock.json` et crée le tag) → commit `chore(release): v<version>` → `git push --follow-tags` (le push déclenche le déploiement Vercel).
- Penser à vérifier `npm test` + `npm run build` avant de bumper.

## Git & mémoire projet

- Release **v1.2.0** (2026-10-25) : l'application s'appelle « Révisions » ; icône de l'app dans l'en-tête ; **thème clair/sombre** avec bascule (lune / soleil) ; **plus aucun emoji** (icônes SVG via `IconGlyph`) ; bouton « Valider » vert avec coche pleine ; écran des niveaux avec rappel de l'exercice et points gagnables ; table de multiplication en grille 3×3 ; indice de la droite graduée sans la réponse. 4 commits (`feat(app)`, `feat(ui)`, `test`, `docs`).
- Release **v1.1.0** (2026-10-20) : PWA installable (favicons générés par `scripts/generate-favicons.mjs`, `site.webmanifest`, service worker `public/sw.js` + `src/lib/pwa.js`) ; tag `v1.1.0` poussé sur `main`. La précédente **v1.0.0** (2026-10-20) : 3 commits (`feat!: réécris l'application en Vue 3 + Vite 8 + Tailwind v4`, `test: ajoute la suite de tests unitaires et E2E`, `fix(deploy): install npm install sur Vercel (npm ci en EUSAGE) + README`). Production : `revisions-enfants.vercel.app`.
- `vercel.json` : `installCommand` = **`npm install`** (et non `npm ci`) — le `package-lock.json` généré sur macOS ne contient pas le sous-arbre optionnel `wasm32-wasi` de `@tailwindcss/oxide`, donc `npm ci` échoue en EUSAGE sur l'arborescence Linux de Vercel. Le build Vercel doit rester vert : vérifier `Output Directory: dist` et `installCommand: npm install` sur le dashboard.
- Le push sur `main` déclenche le déploiement Vercel (projet `revisions-enfants`, Node 24.x). Les alias de prévisualisation sont derrière la protection SSO Vercel ; l'alias de production est public.
- La mémoire projet est dans `.opencode/memory/project.md` : la garder à jour en même temps que ce fichier.
