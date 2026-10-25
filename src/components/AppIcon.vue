<script setup>
/**
 * Icône de l'application (variante inline de `public/favicon.svg`).
 * Inline pour éviter une requête réseau et pour rester nette à toute taille.
 */
defineProps({
    /** Taille de l'icône (classes Tailwind). */
    sizeClass: { type: String, default: 'w-10 h-10' },
})
</script>

<template>
    <svg
        :class="sizeClass"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
    >
        <defs>
            <linearGradient id="app-icon-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#818cf8" />
                <stop offset="1" stop-color="#4338ca" />
            </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill="url(#app-icon-bg)" />
        <g fill="#ffffff">
            <circle cx="32" cy="14" r="6" />
            <rect x="11" y="27.5" width="42" height="8" rx="4" />
            <circle cx="32" cy="50" r="6" />
        </g>
    </svg>
</template>
