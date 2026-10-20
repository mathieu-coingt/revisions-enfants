<script setup>
import ActionButton from './ActionButton.vue'
import { openLevelChoice } from '../stores/app'

const openDivisions = () => openLevelChoice('division')
const openRuler = () => openLevelChoice('ruler')
const openSubs = () => openLevelChoice('subs')
</script>

<template>
    <div class="bg-white rounded-3xl shadow-xl p-8 text-center border-4 border-[var(--card-border)]">
        <h2 class="text-3xl font-bold text-indigo-700 mb-2">Que veux-tu travailler ?</h2>
        <p class="text-slate-500 mb-6">Choisis un exercice.</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ActionButton variant="primary" size="card" @click="openDivisions">➗ Divisions posées</ActionButton>
            <ActionButton variant="success" size="card" @click="openRuler">📏 Droites graduées</ActionButton>
            <ActionButton variant="warning" size="card" @click="openSubs">➖ Soustractions posées</ActionButton>
        </div>
    </div>
</template>
