<script setup>
/**
 * Icônes vectorielles (trait) de l'application.
 *
 * Le trait utilise `currentColor` : l'icône hérite de la couleur du texte du
 * bouton qui la contient → contraste garanti (clair / sombre), contrairement
 * aux emojis (couleurs fixes, souvent illisibles sur un fond coloré).
 */
defineProps({
    /** nom du glyphe (voir GLYPHS) */
    name: { type: String, required: true },
    /** classes Tailwind de taille (ex. `w-5 h-5`) */
    sizeClass: { type: String, default: 'w-4 h-4' },
})

/** Tracés (format SVG `d`), un par glyphe. */
const GLYPHS = {
    /* --- navigation & chrome --- */
    home: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    sun: 'M12 8a4 4 0 0 1 0 8 4 4 0 0 1 0-8ZM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
    moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
    trophy: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z',
    dot: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z',

    /* --- actions --- */
    check: 'M20 6 9 17l-5-5',
    // Coche pleine (sans cercle) : bien plus lisible qu'un contour traversé
    // d'un cercle, notamment sur un bouton de couleur.
    'check-solid': 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    'circle-check': 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM9 12l2 2 4-4',
    'circle-x': 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM15 9l-6 6M9 9l6 6',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    pencil: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5ZM15 5l4 4',
    lightbulb: 'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4',
    rocket: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91 0zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5',
    zap: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
    compass: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76Z',
    book: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20',
    // Tableau 3 × 3 : évoque la grille des produits d'une table de multiplication
    grid: 'M3 3h18v18H3z M9 3v18 M15 3v18 M3 9h18 M3 15h18',

    /* --- flèches & rotations --- */
    'arrow-up': 'M12 19V5M5 12l7-7 7 7',
    'arrow-down': 'M12 5v14M19 12l-7 7-7-7',
    'arrow-left': 'M19 12H5M12 19l-7-7 7-7',
    'corner-up-left': 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10H9',
    'rotate-ccw': 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5',
    'rotate-cw': 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5',

    /* --- exercices --- */
    divide: 'M12 4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM12 16.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM4 12h16',
    ruler: 'M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0l-4.6-4.6a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4ZM7.5 10.5l2 2M10.5 7.5l2 2M13.5 4.5l2 2M4.5 13.5l2 2M16.5 19.5l2 2',
}

/** Glyphes pleins (aucun contour : `fill` + pas de `stroke`). */
const FILLED = ['dot', 'check-solid']
</script>

<template>
    <svg
        :class="sizeClass"
        viewBox="0 0 24 24"
        :fill="FILLED.includes(name) ? 'currentColor' : 'none'"
        :stroke="FILLED.includes(name) ? 'none' : 'currentColor'"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        <path :d="GLYPHS[name]" />
    </svg>
</template>
