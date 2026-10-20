<script setup>
/**
 * Message de retour (succès / erreur / indice).
 * Le préfixe emoji rend le message marquant :
 * 👍 succès, ❌ erreur de réponse, pas de préfixe pour l'indice (il porte déjà 💡).
 */
defineProps({
    msg: { type: Object, default: null },
})

const TYPES = {
    ok: 'bg-emerald-100 text-emerald-700',
    warn: 'bg-rose-100 text-rose-700',
    bad: 'bg-rose-100 text-rose-700',
    hint: 'bg-amber-100 text-amber-800',
}

const PREFIX = {
    ok: '👍',
    warn: '❌',
    bad: '❌',
    hint: '',
}
</script>

<template>
    <div
        v-if="msg"
        data-testid="feedback"
        class="mt-3 p-4 rounded-xl text-lg font-bold flex items-start gap-2"
        :class="TYPES[msg.type] || TYPES.warn"
    >
        <span v-if="PREFIX[msg.type]" class="shrink-0">{{ PREFIX[msg.type] }}</span>
        <span v-html="msg.text"></span>
    </div>
</template>
