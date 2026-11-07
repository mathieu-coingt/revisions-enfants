<script setup>
import { computed, ref } from 'vue'
import ExerciseCard from '../../components/ExerciseCard.vue'
import ExerciseToolbar from '../../components/ExerciseToolbar.vue'
import ActionBar from '../../components/ActionBar.vue'
import ActionButton from '../../components/ActionButton.vue'
import IconGlyph from '../../components/IconGlyph.vue'
import StepChips from '../../components/StepChips.vue'
import InstructionBox from '../../components/InstructionBox.vue'
import FeedbackBox from '../../components/FeedbackBox.vue'
import Keypad from '../../components/Keypad.vue'
import MethodBox from '../../components/MethodBox.vue'
import FormModal from '../../components/FormModal.vue'
import { appState } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { levelBadge } from '../../lib/levels'
import * as ruler from '../ruler/state'
import * as subtraction from '../subtraction/state'
import { customFields, parseCustom, validateCustom } from '../ruler/custom'

const STEP_LABELS = ['1 · Compte', '2 · Distance', '3 · Intervalle', '4 · Graduations']

const METHOD_STEPS = [
    '<b>Compte</b> les intervalles (les espaces, pas les traits).',
    '<b>Distance</b> : grand nombre − petit nombre.',
    '<b>Intervalle</b> : distance ÷ nombre d’intervalles.',
    '<b>Gradue</b> : ajoute un intervalle de repère en repère jusqu’à la flèche.',
]

const Rl = ruler.state
const customOpen = ref(false)

/* ---------- Affichage ---------- */

const svg = computed(() => ruler.svg())
const instruction = computed(() => ruler.instruction())
const badge = computed(() => levelBadge(Rl.lv, Rl.custom))
const keys = computed(() => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ',', '⌫'].filter(key => key !== ',' || Rl.d))
const logHtml = computed(() => (Rl.log.length
    ? Rl.log.map(line => `<div>${line}</div>`).join('')
    : '<span class="text-slate-400">Ton cahier de brouillon…</span>'))

/* ---------- Exercices liés ---------- */

/** Ouvre la soustraction posée correspondant à la distance de la droite. */
const poseSubtraction = () => {
    const end = Rl.s + Rl.K * Rl.h
    subtraction.startTask({ source: 'ruler', a: end, b: Rl.s, dp: Rl.d })
}

/* ---------- Exercice personnalisé ---------- */

const startCustomRuler = (values) => {
    customOpen.value = false
    ruler.startCustom(parseCustom(values))
    appState.view = 'ruler'
}

/* ---------- Clavier ---------- */

useKeypad({
    isActive: () => appState.view === 'ruler' && !customOpen.value,
    onDigit: ruler.keyIn,
    onDelete: () => ruler.keyIn('⌫'),
    onEnter: ruler.check,
    onExtraKey: (key) => {
        if (!Rl.d) return false
        ruler.keyIn(',')
        return true
    },
})
</script>

<template>
    <ExerciseCard :badge="badge">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle droite"
                @new="ruler.newRuler"
                @custom="customOpen = true"
                @secondary="ruler.restart"
            />
        </template>

        <p class="font-bold text-indigo-700 mb-2">Écris dans le cadre le nombre indiqué par la flèche.</p>

        <StepChips :labels="STEP_LABELS" :current="ruler.currentStep()" :done="Rl.done" />

        <!-- La droite garde une largeur minimale (les nombres doivent rester
             lisibles) : sur téléphone, le tracé défile horizontalement. -->
        <div class="overflow-x-auto pb-1">
            <div class="paper text-slate-700 min-w-[520px]" style="--cw:28px;width:100%" v-html="svg"></div>
        </div>

        <div class="font-mono text-sm bg-indigo-50 rounded-xl p-3 mt-2 min-h-[3rem]" v-html="logHtml"></div>

        <InstructionBox :html="instruction" />
        <FeedbackBox :msg="Rl.msg" />

        <div class="mt-3 border-b-4 border-dashed border-amber-400 bg-amber-100 text-amber-900 rounded-lg px-3 py-2 font-mono text-xl font-bold min-h-[2.75rem]" :class="{ hidden: Rl.done }">
            {{ Rl.entry }}<span class="caret"></span>
        </div>

        <div v-show="!Rl.done" class="mt-3">
            <Keypad :keys="keys" @key="ruler.keyIn" />
        </div>

        <ActionBar>
            <template v-if="Rl.done">
                <ActionButton variant="success" size="lg" grow @click="ruler.newRuler">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une droite
                </ActionButton>
            </template>
            <template v-else>
                <ActionButton variant="validate" size="md" grow @click="ruler.check">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton variant="soft-warning" size="md" @click="ruler.showHint">
                    <IconGlyph name="lightbulb" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Indice</span>
                </ActionButton>
                <ActionButton v-if="!Rl.direct && Rl.steps[Rl.i]?.k === 'D'" variant="soft-success" size="md" @click="poseSubtraction">
                    <IconGlyph name="pencil" size-class="w-[18px] h-[18px]" />
                    Poser la soustraction
                </ActionButton>
                <ActionButton variant="soft-success" size="md" @click="ruler.toggleDirect">
                    <IconGlyph :name="Rl.direct ? 'arrow-left' : 'zap'" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">{{ Rl.direct ? 'Méthode pas à pas' : 'Je connais la réponse' }}</span>
                </ActionButton>
            </template>
        </ActionBar>

        <template #footer>
            <MethodBox :steps="METHOD_STEPS" />
        </template>

        <FormModal
            :open="customOpen"
            title="Créer ta droite graduée"
            :fields="customFields"
            :validate="validateCustom"
            @close="customOpen = false"
            @submit="startCustomRuler"
        />
    </ExerciseCard>
</template>
