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
import TableModal from '../../components/TableModal.vue'
import PaperSheet from '../../components/PaperSheet.vue'
import PaperRow from '../../components/PaperRow.vue'
import { appState } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { useViewportWidth } from '../../lib/useViewport'
import { computeCellWidth, availablePaperWidth } from '../../lib/paper'
import * as division from '../division/state'
import * as subtraction from '../subtraction/state'
import { customFields, parseCustom, validateCustom } from '../division/custom'

const STEP_LABELS = ['1 · Divise', '2 · Multiplie', '3 · Soustrais', '4 · Abaisse']

const METHOD_STEPS = [
    '<b>Divise</b> : combien de fois le diviseur dans la tranche ?',
    '<b>Multiplie</b> : chiffre du quotient × diviseur.',
    '<b>Soustrais</b> : tranche − résultat = reste.',
    '<b>Abaisse</b> le chiffre suivant et recommence.',
]

const G = division.state
const customOpen = ref(false)
const tableOpen = ref(false)
const viewportWidth = useViewportWidth()

/* ---------- Affichage ---------- */

const paper = computed(() => division.paper())

const cellWidth = computed(() => {
    const available = availablePaperWidth(viewportWidth.value)
    return computeCellWidth(
        available,
        paper.value.cols + paper.value.rowsCount,
        { min: available < 420 ? 24 : 28 },
    )
})

const instruction = computed(() => division.instruction())
const LEVEL_LABEL = { cm1: 'CM1', cm2: 'CM2', custom: 'Perso' }
const badge = computed(() => LEVEL_LABEL[G.mode] || 'CM1')
const quotientChars = computed(() => G.quotient.split(''))

/** Cases de saisie (phase « reste » : un chiffre par case, de droite à gauche). */
const slotsFor = (span) => Array.from({ length: span }, (_, index) => {
    const position = span - 1 - index
    return { char: G.entry[position] || '', on: position === G.entry.length }
})

const inputStyle = (item) =>
    `grid-column:${item.col} / span ${item.span}` + (G.phase === 'r' ? `;grid-template-columns:repeat(${item.span},1fr)` : '')

/* ---------- Exercices liés ---------- */

/** Ouvre la soustraction posée correspondant au calcul en cours. */
const poseSubtraction = () => {
    const step = G.steps[G.si]
    if (!step) return
    subtraction.startTask({ source: 'division', a: step.w, b: step.p, dp: 0 })
}

/* ---------- Exercice personnalisé ---------- */

const startCustomGame = (values) => {
    const { dividend, divisor } = parseCustom(values)
    customOpen.value = false
    division.startCustom({ dividend, divisor })
    appState.view = 'division'
}

/* ---------- Clavier ---------- */

useKeypad({
    isActive: () => appState.view === 'division' && !customOpen.value,
    onDigit: division.keyIn,
    onDelete: division.keyDel,
    onEnter: () => {
        if (G.done) return
        if (G.phase === 'b') division.bringDown()
        else division.checkStep()
    },
})
</script>

<template>
    <ExerciseCard :badge="badge">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle division"
                @new="division.newDivision"
                @custom="customOpen = true"
                @secondary="division.restartDivision"
            />
        </template>

        <StepChips :labels="STEP_LABELS" :current="division.currentStep()" :done="G.done" />

        <div class="overflow-x-auto pb-1">
            <div class="flex justify-center min-w-max">
                <PaperSheet :cell-width="cellWidth" :columns="paper.cols" :rows-count="paper.rowsCount">
                    <PaperRow v-for="(row, index) in paper.rows" :key="index" :items="row.items" :ul="row.ul">
                        <template #input="{ item }">
                            <div class="cin" :class="{ rtl: G.phase === 'r' }" :style="inputStyle(item)">
                                <template v-if="G.phase === 'r'">
                                    <span v-for="(slot, slotIndex) in slotsFor(item.span)" :key="slotIndex" class="slot" :class="{ on: slot.on }">{{ slot.char }}</span>
                                </template>
                                <template v-else>
                                    <span>{{ G.entry }}</span><i class="caret"></i>
                                </template>
                            </div>
                        </template>
                    </PaperRow>

                    <template #right>
                        <div class="divisor">{{ G.divisor }}</div>
                        <div class="qrow">
                            <div v-for="(char, charIndex) in quotientChars" :key="charIndex" class="cell">{{ char }}</div>
                            <div v-if="!G.done && G.phase === 'q'" class="cin"><span>{{ G.entry }}</span><i class="caret"></i></div>
                        </div>
                    </template>
                </PaperSheet>
            </div>
        </div>

        <InstructionBox :html="instruction" />
        <FeedbackBox :msg="G.msg" />

        <div v-show="!G.done && G.phase !== 'b'" class="mt-3">
            <Keypad @key="division.keyIn" />
        </div>

        <ActionBar>
            <template v-if="G.done">
                <ActionButton variant="success" size="lg" grow @click="division.newDivision">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une division
                </ActionButton>
            </template>
            <template v-else-if="G.phase === 'b'">
                <ActionButton variant="warning" size="lg" grow @click="division.bringDown">
                    <IconGlyph name="arrow-down" size-class="w-5 h-5" />
                    Abaisser le {{ G.digits[G.steps[G.si].end + 1] }}
                </ActionButton>
            </template>
            <template v-else>
                <ActionButton v-if="G.phase === 'r'" variant="soft-success" size="md" @click="poseSubtraction">
                    <IconGlyph name="pencil" size-class="w-[18px] h-[18px]" />
                    Poser la soustraction
                </ActionButton>
                <ActionButton variant="validate" size="md" grow @click="division.checkStep">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton variant="soft-warning" size="md" @click="division.showHint">
                    <IconGlyph name="lightbulb" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Indice</span>
                </ActionButton>
                <ActionButton variant="soft-primary" size="md" title="Table de multiplication" aria-label="Table de multiplication" @click="tableOpen = true">
                    <IconGlyph name="table" size-class="w-6 h-6 sm:w-5 sm:h-5" />
                    <span class="label-compact">Table</span>
                </ActionButton>
            </template>
        </ActionBar>

        <template #footer>
            <MethodBox :steps="METHOD_STEPS" note="Le reste doit toujours être plus petit que le diviseur." />
        </template>

        <FormModal
            :open="customOpen"
            title="Créer ta division"
            :fields="customFields"
            :validate="validateCustom"
            @close="customOpen = false"
            @submit="startCustomGame"
        />

        <TableModal :open="tableOpen" :divisor="G.divisor" @close="tableOpen = false" />
    </ExerciseCard>
</template>
