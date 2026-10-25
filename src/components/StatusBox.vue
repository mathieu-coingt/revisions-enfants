<script setup>
/**
 * Bloc de statut : une **seule** zone qui affiche soit la consigne de
 * l'exercice (état neutre), soit le retour (succès / erreur).
 *
 * Pourquoi un bloc unique : quand le message de retour apparaît **à la place**
 * de la consigne (et non en plus), le pavé numérique et les boutons ne
 * bougent plus — plus de décalage de hauteur pendant la partie.
 *
 * La typographie est uniforme (`text-base`) : le retour a la même taille que
 * le reste de l'interface, seule la couleur (et l'icône) porte l'état.
 */
import IconGlyph from './IconGlyph.vue'

defineProps({
    /** Consigne affichée quand il n'y a pas de message (contenu HTML). */
    html: { type: String, default: '' },
    /** Message de retour : { type: 'ok'|'warn'|'bad'|'hint', text, icon? }. */
    msg: { type: Object, default: null },
})

/** Apparence du bloc selon l'état du message. */
const TYPES = {
    ok: 'bg-emerald-100 border-emerald-200 text-emerald-700',
    warn: 'bg-rose-100 border-rose-200 text-rose-700',
    bad: 'bg-rose-100 border-rose-200 text-rose-700',
    hint: 'bg-amber-100 border-amber-200 text-amber-800',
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
        data-testid="status"
        class="mt-4 p-4 rounded-2xl border-2 text-base leading-relaxed min-h-[4.25rem] flex items-center max-w-[var(--col)] mx-auto transition-colors"
        :class="msg ? (TYPES[msg.type] || TYPES.warn) : 'bg-indigo-50/70 border-indigo-100 text-slate-600'"
    >
        <!-- Retour : succès, erreur ou indice -->
        <span v-if="msg" class="inline-flex items-start gap-2" data-testid="feedback">
            <IconGlyph :name="msg.icon || ICONS[msg.type] || 'circle-x'" size-class="w-5 h-5 shrink-0" />
            <span>{{ msg.text }}</span>
        </span>
        <!-- Consigne (état neutre) -->
        <span v-else data-testid="instruction" v-html="html"></span>
    </div>
</template>
