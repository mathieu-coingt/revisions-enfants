<script setup>
/**
 * Message de retour (succès / erreur / indice).
 *
 * L'icône rend le message marquant (style unifié avec le reste de l'app) :
 * coche (succès), croix (erreur de réponse), ampoule (indice).
 * Un message peut imposer sa propre icône (`msg.icon`, ex. trophée du score).
 *
 * La typographie est **uniforme** (`text-base`, comme le `StatusBox` des
 * tables) : le retour a la même taille que le reste de l'interface, seule la
 * couleur et l'icône portent l'état.
 */
import IconGlyph from './IconGlyph.vue'

defineProps({
    msg: { type: Object, default: null },
})

const TYPES = {
    ok: 'bg-emerald-100 text-emerald-700',
    warn: 'bg-rose-100 text-rose-700',
    bad: 'bg-rose-100 text-rose-700',
    hint: 'bg-amber-100 text-amber-800',
}

/** Icône par défaut pour chaque type de message. */
const ICONS = {
    ok: 'circle-check',
    warn: 'circle-x',
    bad: 'circle-x',
    hint: 'lightbulb',
}
</script>

<template>
    <div
        v-if="msg"
        data-testid="feedback"
        class="mt-3 p-4 rounded-2xl text-base leading-relaxed flex items-start gap-2 max-w-[var(--col)] mx-auto"
        :class="TYPES[msg.type] || TYPES.warn"
    >
        <IconGlyph :name="msg.icon || ICONS[msg.type] || 'circle-x'" size-class="w-5 h-5 shrink-0" />
        <span v-html="msg.text"></span>
    </div>
</template>
