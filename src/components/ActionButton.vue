<script setup>
/**
 * Bouton d'action générique : une seule definition des styles (variantes + tailles).
 * Toute modification de l'apparence d'un bouton se fait ici.
 */
const props = defineProps({
    /** primary | success | warning | danger | rose | sky | teal | purple | neutral | brand | soft-primary | soft-success | soft-warning | keypad | validate */
    variant: { type: String, default: 'primary' },
    /** xs (barre d'outils) | sm (pastille) | md (action) | lg (action principale) | card | home (CTA d'accueil) */
    size: { type: String, default: 'md' },
    /** le bouton occupe toute la largeur disponible (flex-1) */
    grow: { type: Boolean, default: false },
    type: { type: String, default: 'button' },
    title: { type: String, default: '' },
    ariaLabel: { type: String, default: '' },
})

const VARIANTS = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    success: 'bg-emerald-500 hover:bg-emerald-600 text-white',
    warning: 'bg-amber-500 hover:bg-amber-600 text-white',
    // Action destructive (annulation, abandon) : rose **profond**, pour ne pas
    // être confondu avec le rose vif du CTA « Encore une partie ».
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
    // Rose vif : réservé aux CTA (tables de multiplication sur l'accueil,
    // « Encore une partie »). L'app garde « erreur = rose ».
    rose: 'bg-rose-500 hover:bg-rose-600 text-white',
    // Bleu ciel : carte « Additions posées » de l'accueil.
    sky: 'bg-sky-600 hover:bg-sky-700 text-white',
    // Sarcelle : carte « Multiplications posées » de l'accueil.
    teal: 'bg-teal-600 hover:bg-teal-700 text-white',
    // Violet : réservé au « Mode personnalisé » (distinct des niveaux, dont « Difficile » en orange).
    purple: 'bg-purple-600 hover:bg-purple-700 text-white',
    neutral: 'bg-slate-200 hover:bg-slate-300 text-slate-900',
    // Logo de l'en-tête (icône + « Révisions ») : sans fond, il reste un
    // logo à l'œil mais c'est un CTA qui ramène à l'accueil.
    brand: 'bg-transparent hover:opacity-80 text-indigo-600',
    'soft-primary': 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700',
    'soft-success': 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700',
    'soft-warning': 'bg-amber-100 hover:bg-amber-200 text-amber-800',
    keypad: 'bg-white border-2 border-indigo-200 hover:bg-indigo-50 text-indigo-700',
    // Bouton « Valider » : couleur dédiée (vert) pour qu'il ressorte parmi
    // les autres boutons de l'exercice (tous en teinte douce). À utiliser
    // avec une taille `md` ou `lg` (le corps du texte est agrandi).
    validate: 'btn-validate bg-emerald-600 hover:bg-emerald-700 text-white text-lg shadow-lg',
}

const SIZES = {
    // Les tailles « tactiles » (xs / sm / key) sont plus hautes sur petit
    // écran (`sm:` = 640 px) : 40 px de haut minimum pour un doigt d'enfant.
    xs: 'text-xs px-3 py-2 sm:py-1.5 rounded-full',
    sm: 'text-sm px-3 sm:px-4 py-2 sm:py-1.5 rounded-full shadow',
    md: 'px-4 py-3 rounded-xl shadow',
    lg: 'py-3 rounded-xl shadow-lg',
    tile: 'p-4 rounded-2xl text-lg',
    // Case compacte (choix d'une table) : contenu empilé (petit libellé
    // au-dessus d'un grand nombre). L'écart vertical reste celui de la
    // classe de base (`gap-2`) : on ne le surcharge pas ici.
    cell: 'flex-col px-2 py-3 rounded-2xl shadow',
    card: 'p-5 rounded-2xl text-lg shadow-lg transform hover:-translate-y-1',
    // CTA de l'accueil : icône au-dessus du libellé, **padding vertical 40 px**
    // (haut et bas). Pas de format carré → les cartes restent compactes.
    home: 'w-full px-4 py-10 rounded-2xl text-base sm:text-lg shadow-lg transform hover:-translate-y-1 flex-col gap-3',
    key: 'text-xl py-3 sm:py-2 rounded-xl shadow-sm',
    // Logo de l'en-tête : pas de padding visible (le logo reste aligné sur
    // le bord de la carte), mais une zone de clic confortable.
    logo: 'gap-2 sm:gap-3 rounded-xl py-1 text-lg sm:text-2xl',
}
</script>

<template>
    <button
        :type="type"
        :title="title || undefined"
        :aria-label="ariaLabel || title || undefined"
        class="relative inline-flex items-center justify-center gap-2 font-bold transition btn-press"
        :class="[VARIANTS[variant], SIZES[size], { 'flex-1': grow }]"
    >
        <slot />
    </button>
</template>
