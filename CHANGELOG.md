# Changelog

Toutes les évolutions notables de ce projet sont consignées dans ce fichier.

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)
et le projet suit le [versionnement sémantique](https://semver.org/lang/fr/).

## [Unreleased]

## [1.9.0] - 2026-12-06

### Added
- Publication open source : licence MIT, `CONTRIBUTING.md` (contributions non acceptées), `SECURITY.md`, désactivation des issues vierges, intégration continue GitHub Actions.

### Changed
- `README.md` : bandeau d'information (projet personnel, aucune contribution), badges et section licence.
- `.gitignore` : fichiers d'environnement local et d'outils d'assistance.

### Changed
- Documentation : `README.md` et `AGENTS.md` reflètent Node 26, le cache immutable des assets et le `vercel.json` actuel.
- Performances : `preconnect` vers les serveurs de Google Fonts pour accélérer le premier chargement des polices.
- Performances : les fichiers hachés de `/assets/` sont servis avec un cache immutable d'un an (`vercel.json`).
- Dépendance de test : jsdom 29 → 31.
- Dépendances NPM mises à jour : Vue 3.5.47, Vite 8.4.1, Tailwind CSS 4.3.5, plugin Vue 6.1.1, Vitest 5.1.2, Playwright 1.65.2, Vue Test Utils 2.6.0.
- Node.js : passage à la LTS 26 (`.nvmrc`) ; le minimum requis reste Node ≥ 22.12.
- Documentation : `README.md` mis à jour (multiplications posées, confettis, architecture, mises à jour de la PWA, cycle de release, lien vers le changelog).
- Documentation : `AGENTS.md` est condensé (conventions et pièges uniquement, sans historique ni chiffres qui se périment) et décrit la règle du changelog.
- Multiplications posées : les zéros de décalage sont affichés en rouge, y compris la case de saisie à remplir (thèmes clair et sombre).

## [1.8.0] - 2026-11-15

### Added
- Exercice « multiplications posées » : niveaux Facile (10 points), Moyen (15) et Difficile (20), mode personnalisé (5) ; une ligne de produit partiel par chiffre du multiplicateur (0 de décalage, retenues), puis addition des lignes.
- Carte d'accueil des multiplications (sarcelle), placée entre les soustractions et les tables.
- Addition : le niveau Difficile additionne 3 nombres, avec une retenue pouvant aller jusqu'à 2.

## [1.7.1] - 2026-11-13

### Fixed
- PWA : hors-ligne, l'application installée servait une ancienne version. Le service worker s'active désormais immédiatement (`skipWaiting()` + `clients.claim()`), le précache est obligatoire, les anciens caches sont purgés et le cache est lu par son nom.
- PWA : le service worker est revérifié quand l'application revient au premier plan.

## [1.7.0] - 2026-11-08

### Added
- Un rechargement de la page en plein exercice demande confirmation au navigateur (l'accueil et le choix du niveau ne sont pas concernés).

## [1.6.0] - 2026-11-08

### Added
- Exercice « additions posées » : niveaux Facile (5 points), Moyen (10) et Difficile (15), mode personnalisé, déroulé colonne par colonne avec retenues.
- Barème propre à chaque exercice (`POINTS_BY_EXERCISE`).
- Barre d'outils unifiée dans tous les exercices : « Nouvelle … », « Recommencer », « Changer de niveau ».
- Le logo « Révisions » de l'en-tête ramène à l'accueil.

### Changed
- Les niveaux CM1 / CM2 laissent la place à Facile / Moyen / Difficile pour la soustraction, la division et la droite graduée.
- L'accueil est réordonné : additions, soustractions, tables, divisions, droites graduées.
- Le « Mode personnalisé » passe en violet pour ne plus se confondre avec le niveau Difficile ; il n'existe plus que sur l'écran de choix du niveau.
- Espacement régularisé sur l'écran « Choisis ton niveau ».
- Droite graduée : les décimales sont réservées au niveau Difficile et limitées aux petits nombres. Division : le diviseur ne dépasse jamais 2 chiffres.

### Fixed
- Les nombres saisis sont lus strictement (plus de `parseInt` qui tronque « 5 321 » en 5) et la droite graduée compare sans arrondi.
- Avertissements de la configuration Vite.

## [1.5.4] - 2026-10-25

### Fixed
- PWA : la version déployée est revérifiée quand l'application revient au premier plan, uniquement sur l'accueil pour ne jamais perdre une saisie en cours.

## [1.5.3] - 2026-10-25

### Fixed
- Le numéro de version est centré dans le pied de page.

## [1.5.2] - 2026-10-25

### Fixed
- PWA : l'application installée se met à jour toute seule. Le cache du service worker est versionné par release, `version.json` est écrit au build, et l'application se recharge si la version déployée diffère de celle exécutée.
- La hauteur de la coquille est calculée en JavaScript depuis `visualViewport`, ce qui garde la zone visible correcte dans un onglet comme dans une PWA.

## [1.5.1] - 2026-10-25

### Fixed
- Coquille de l'application : seule la zone centrale défile, l'en-tête et le numéro de version restent toujours visibles (le pied de page passait sous la ligne de flottaison sur mobile).
- Les marges de sécurité (encoche, barre d'accueil) ne créent plus de zone défilable fantôme.
- L'ombre de l'en-tête reste visible pendant le défilement.

## [1.5.0] - 2026-10-25

### Added
- Confettis de félicitations à chaque exercice réussi (`canvas-confetti`), respectant la préférence « réduire les animations ».

### Changed
- Tables de multiplication : le récapitulatif de fin affiche toutes les saisies de chaque multiplication, dans l'ordre.

## [1.4.0] - 2026-10-25

### Added
- Retour tactile sur les boutons et le pavé numérique (avec vibration sur téléphone).
- Libellés réduits à l'icône sur téléphone, avec nom accessible conservé.

### Changed
- Refonte de la mise en page : une colonne de lecture de 940 px, en-tête et pied de page alignés sur la carte, mode sombre complet.
- Tables de multiplication : un bloc de statut unique remplace la consigne par le retour sans changer de hauteur, et les messages annoncent les points gagnés ou perdus.
- L'icône de la table de multiplication devient une grille 3 × 3 partout (la croix se confondait avec « Fermer »).
- Typographie des messages uniformisée.

## [1.3.0] - 2026-10-25

### Added
- Exercice « tables de multiplication » : parties chronométrées (Facile 2 min, Moyen 1 min 30, Difficile 1 min), objectif de 100 points, +10 par bonne réponse, −5 par erreur, −2 pour passer ; récapitulatif de fin.

### Changed
- Accueil refait : deux cartes par ligne, non carrées.
- Icônes d'opérations en signes simples et icônes de niveau en histogramme.

## [1.2.0] - 2026-10-25

### Added
- Thème clair / sombre avec bascule, mémorisé et aligné sur la préférence système.
- Barème de points par niveau (CM1 10, CM2 15, personnalisé 5), affiché sur l'écran des niveaux.

### Changed
- L'application s'appelle « Révisions » et affiche son icône dans l'en-tête.
- Les emojis sont remplacés par des icônes SVG.
- Bouton « Valider » vert avec coche pleine.

### Fixed
- L'indice de la droite graduée ne donne plus la réponse.

## [1.1.0] - 2026-10-20

### Added
- L'application est installable (PWA) : icônes générées, manifeste, service worker pour le hors-ligne.

## [1.0.0] - 2026-10-20

### Added
- Première version : application Vue 3 + Vite 8 + Tailwind v4, 100 % côté client, avec les exercices de division posée, droite graduée et soustraction posée, une suite de tests unitaires et E2E, et le déploiement sur Vercel.

[Unreleased]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.9.0...HEAD
[1.9.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.5.4...v1.6.0
[1.5.4]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.5.3...v1.5.4
[1.5.3]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.5.2...v1.5.3
[1.5.2]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/mathieu-coingt/revisions-enfants/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/mathieu-coingt/revisions-enfants/releases/tag/v1.0.0
