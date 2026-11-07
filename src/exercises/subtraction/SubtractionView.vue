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
import PaperSheet from '../../components/PaperSheet.vue'
import PaperRow from '../../components/PaperRow.vue'
import { appState } from '../../stores/app'
import { useKeypad } from '../../lib/useKeypad'
import { useViewportWidth } from '../../lib/useViewport'
import { computeCellWidth, availablePaperWidth } from '../../lib/paper'
import { levelBadge } from '../../lib/levels'
import * as subtraction from '../subtraction/state'
import * as division from '../division/state'
import * as ruler from '../ruler/state'
import { customFields, parseCustom, validateCustom } from '../subtraction/custom'

const STEP_LABELS = ['1 · Compare', '2 · Calcule']

const METHOD_STEPS = [
    'On commence par la <b>droite</b> (les unités).',
    '<b>Compare</b> le chiffre du haut et celui du bas : peut-on retirer ?',
    'Sinon, <b>ajoute 10</b> au chiffre du haut et retiens <b>1</b> pour le chiffre du dessous, colonne suivante.',
    '<b>Calcule</b>, écris le chiffre, passe à la colonne de gauche.',
]

const Sb = subtraction.state
const customOpen = ref(false)
const viewportWidth = useViewportWidth()

/* ---------- Affichage ---------- */

const paper = computed(() => subtraction.paper())
const instruction = computed(() => subtraction.instruction())
const badge = computed(() => levelBadge(Sb.lv, Sb.custom && !Sb.ret))

const cellWidth = computed(() => {
    const available = availablePaperWidth(viewportWidth.value)
    return computeCellWidth(available, paper.value.columnsCount, { min: available < 420 ? 24 : 30 })
})

/* ---------- Retour vers l'exercice d'origine ---------- */

const backToSource = () => {
    const source = Sb.ret
    Sb.ret = null
    if (source === 'division') division.resumeFromSubs()
    else if (source === 'ruler') ruler.resumeFromSubs()
}

/* ---------- Exercice personnalisé ---------- */

const startCustomSubs = (values) => {
    customOpen.value = false
    subtraction.startCustom(parseCustom(values))
    appState.view = 'subs'
}

/* ---------- Clavier ---------- */

useKeypad({
    isActive: () => appState.view === 'subs' && !customOpen.value,
    onDigit: subtraction.keyIn,
    onDelete: () => subtraction.keyIn('⌫'),
    onEnter: subtraction.check,
})
</script>

<template>
    <ExerciseCard :badge="badge" :show-toolbar="!Sb.ret">
        <template #toolbar>
            <ExerciseToolbar
                new-label="Nouvelle soustraction"
                @new="subtraction.newSubtraction"
                @custom="customOpen = true"
                @secondary="subtraction.restart"
            />
        </template>

        <StepChips :labels="STEP_LABELS" :current="Sb.ph === 'c' ? 0 : 1" :done="Sb.done" />

        <div class="overflow-x-auto pb-1">
            <div class="flex justify-center min-w-max">
                <PaperSheet :cell-width="cellWidth" :columns="paper.columnsCount">
                    <PaperRow v-for="(row, index) in paper.rows" :key="index" :items="row.items" :ul="row.ul">
                        <template #input="{ item }">
                            <div class="cin" :style="`grid-column:${item.col}`">
                                <span>{{ item.text }}</span><i class="caret"></i>
                            </div>
                        </template>
                    </PaperRow>
                </PaperSheet>
            </div>
        </div>

        <InstructionBox :html="instruction" />
        <FeedbackBox :msg="Sb.msg" />

        <div v-show="Sb.ph === 'r' && !Sb.done" class="mt-3">
            <Keypad @key="subtraction.keyIn" />
        </div>

        <ActionBar>
            <template v-if="Sb.done">
                <ActionButton v-if="Sb.ret" variant="primary" size="lg" grow @click="backToSource">
                    <IconGlyph name="corner-up-left" size-class="w-5 h-5" />
                    Retour à l’exercice
                </ActionButton>
                <ActionButton v-else variant="success" size="lg" grow @click="subtraction.newSubtraction">
                    <IconGlyph name="rocket" size-class="w-5 h-5" />
                    Encore une soustraction
                </ActionButton>
            </template>
            <template v-else-if="Sb.ph === 'c'">
                <ActionButton variant="success" size="lg" grow @click="subtraction.choice(true)">
                    <IconGlyph name="check" size-class="w-5 h-5" />
                    Oui, je peux
                </ActionButton>
                <ActionButton variant="warning" size="lg" grow @click="subtraction.choice(false)">
                    <IconGlyph name="plus" size-class="w-5 h-5" />
                    Non, j’ajoute 10
                </ActionButton>
            </template>
            <template v-else>
                <ActionButton variant="validate" size="md" grow @click="subtraction.check">
                    <IconGlyph name="check-solid" size-class="w-[18px] h-[18px]" />
                    Valider
                </ActionButton>
                <ActionButton variant="soft-warning" size="md" @click="subtraction.showHint">
                    <IconGlyph name="lightbulb" size-class="w-[18px] h-[18px]" />
                    <span class="label-compact">Indice</span>
                </ActionButton>
            </template>
        </ActionBar>

        <template #footer>
            <MethodBox :steps="METHOD_STEPS" />
        </template>

        <FormModal
            :open="customOpen"
            title="Créer ta soustraction"
            :fields="customFields"
            :validate="validateCustom"
            @close="customOpen = false"
            @submit="startCustomSubs"
        />
    </ExerciseCard>
</template>
