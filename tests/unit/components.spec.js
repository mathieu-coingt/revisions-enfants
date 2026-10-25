import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ActionButton from '../../src/components/ActionButton.vue'
import FormModal from '../../src/components/FormModal.vue'
import Keypad from '../../src/components/Keypad.vue'
import StepChips from '../../src/components/StepChips.vue'
import AppHeader from '../../src/components/AppHeader.vue'
import ConfirmModal from '../../src/components/ConfirmModal.vue'
import FeedbackBox from '../../src/components/FeedbackBox.vue'
import InstructionBox from '../../src/components/InstructionBox.vue'
import StatusBox from '../../src/components/StatusBox.vue'
import IconGlyph from '../../src/components/IconGlyph.vue'

describe('IconGlyph', () => {
    it('dessine la grille de la table de multiplication', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'table' } })
        const paths = wrapper.findAll('path')
        // Une grille 3 × 3 (cadre + colonnes + lignes) : plus aucune
        // ambiguïté avec l'icône « Fermer ».
        expect(paths.length).toBe(3)
        expect(paths[0].attributes('d')).toBe('M3 4h18v15H3z')
        expect(paths[0].attributes('stroke-width')).toBe('2.2')
        expect(paths[1].attributes('d')).toBe('M9 4v15M15 4v15')
        expect(paths[1].attributes('stroke-width')).toBe('1.6')
        expect(paths[2].attributes('stroke-width')).toBe('1.6')
    })

    it('garde l’épaisseur standard pour les autres glyphes', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'home' } })
        expect(wrapper.find('path').attributes('stroke-width')).toBe('2')
    })
})

describe('Keypad', () => {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

    it('met en évidence la touche enfoncée pendant l’appui', async () => {
        const wrapper = mount(Keypad)
        const key = wrapper.findAll('button')[0]

        expect(key.classes()).not.toContain('key-press')

        await key.trigger('pointerdown')
        expect(key.classes()).toContain('key-press')

        await key.trigger('pointerup')
        await wait(200)
        expect(key.classes()).not.toContain('key-press')
    })

    it('émet la touche pressée', async () => {
        const wrapper = mount(Keypad)
        await wrapper.findAll('button')[1].trigger('click')
        expect(wrapper.emitted('key')).toEqual([['2']])
    })
})

describe('Typographie des messages', () => {
    it('donne la même taille au retour, à la consigne et au bloc de statut', () => {
        const feedback = mount(FeedbackBox, {
            props: { msg: { type: 'ok', text: 'Correct !' } },
        })
        const instruction = mount(InstructionBox, { props: { html: 'Calcule.' } })
        const status = mount(StatusBox, { props: { html: 'Calcule.' } })

        // Les zones de consigne et de retour partagent la typo de l'app.
        for (const wrapper of [feedback, instruction, status]) {
            expect(wrapper.classes()).toContain('text-base')
            expect(wrapper.classes()).not.toContain('text-lg')
        }
    })
})

describe('ActionButton', () => {
    it('applique la variante et la taille demandées', () => {
        const wrapper = mount(ActionButton, {
            props: { variant: 'success', size: 'lg' },
            slots: { default: 'Valider' },
        })
        expect(wrapper.text()).toBe('Valider')
        expect(wrapper.classes()).toContain('bg-emerald-500')
        expect(wrapper.classes()).toContain('rounded-xl')
    })

    it('propose une variante par défaut (primary)', () => {
        const wrapper = mount(ActionButton, { slots: { default: 'OK' } })
        expect(wrapper.classes()).toContain('bg-indigo-600')
    })

    it('utilise type="button" par défaut pour ne pas déclencher un formulaire', () => {
        const wrapper = mount(ActionButton, { slots: { default: 'OK' } })
        expect(wrapper.attributes('type')).toBe('button')
    })

    it('propose une couleur dédiée (verte) pour le bouton « Valider »', () => {
        const wrapper = mount(ActionButton, {
            props: { variant: 'validate', size: 'md' },
            slots: { default: 'Valider' },
        })
        expect(wrapper.classes()).toContain('bg-emerald-600')
        expect(wrapper.classes()).toContain('text-white')
    })
})

describe('FormModal', () => {
    const fields = [{ id: 'a', label: 'Nombre du haut', value: '5321' }]

    const mountModal = (validate) => mount(FormModal, {
        props: { open: true, title: 'Créer', fields, validate },
        global: { stubs: { teleport: true } },
    })

    it('affiche les champs et leurs valeurs par défaut', () => {
        const wrapper = mountModal(() => null)
        expect(wrapper.text()).toContain('Créer')
        expect(wrapper.find('input').element.value).toBe('5321')
    })

    it('affiche le message d’erreur et n’émet pas submit', async () => {
        const wrapper = mountModal(() => 'Vérifie tes nombres')
        await wrapper.findAll('button').at(1).trigger('click')
        expect(wrapper.text()).toContain('Vérifie tes nombres')
        expect(wrapper.emitted('submit')).toBeUndefined()
    })

    it('émet submit avec les valeurs saisies', async () => {
        const wrapper = mountModal(() => null)
        await wrapper.find('input').setValue('999')
        await wrapper.findAll('button').at(1).trigger('click')
        expect(wrapper.emitted('submit')).toEqual([[{ a: '999' }]])
    })

    it('propose un annulation rouge et un lancement vert', () => {
        const buttons = mountModal(() => null).findAll('button')
        const annuler = buttons.find((b) => b.text().includes('Annuler'))
        const partir = buttons.find((b) => b.text().includes('C’est parti'))
        expect(annuler.classes()).toContain('bg-rose-600')
        expect(partir.classes()).toContain('bg-emerald-500')
    })

    it('ne rend rien quand la modale est fermée', () => {
        const wrapper = mount(FormModal, {
            props: { open: false, title: 'Créer', fields, validate: () => null },
            global: { stubs: { teleport: true } },
        })
        expect(wrapper.find('input').exists()).toBe(false)
    })
})

describe('StepChips', () => {
    it('marque l’étape courante et les étapes déjà faites', () => {
        const wrapper = mount(StepChips, { props: { labels: ['1 · Un', '2 · Deux'], current: 1 } })
        const chips = wrapper.findAll('span')
        expect(chips).toHaveLength(2)
        expect(chips[1].classes()).toContain('bg-indigo-600')
        expect(chips[0].classes()).toContain('bg-emerald-100')
    })

    it('met toutes les pastilles en vert une fois terminé', () => {
        const wrapper = mount(StepChips, { props: { labels: ['1 · Un', '2 · Deux'], current: 0, done: true } })
        wrapper.findAll('span').forEach(chip => expect(chip.classes()).toContain('bg-emerald-100'))
    })
})

describe('AppHeader', () => {
    const mountHeader = (score = 30) => mount(AppHeader, {
        props: { score },
        global: { stubs: { teleport: true } },
    })

    const clickScore = async (wrapper) => {
        await wrapper.get('button[title="Réinitialiser le score"]').trigger('click')
    }

    const buttonByText = (wrapper, text) => wrapper.findAll('button').find((b) => b.text().includes(text))

    it('affiche le score', () => {
        expect(mountHeader(30).text()).toContain('30')
    })

    it('demande confirmation avant de réinitialiser le score', async () => {
        const wrapper = mountHeader(30)
        expect(wrapper.text()).not.toContain('Réinitialiser le score ?')
        await clickScore(wrapper)
        expect(wrapper.text()).toContain('Réinitialiser le score ?')
        expect(wrapper.emitted('reset')).toBeUndefined()
    })

    it('émet reset après confirmation', async () => {
        const wrapper = mountHeader(30)
        await clickScore(wrapper)
        await buttonByText(wrapper, 'Remettre à 0').trigger('click')
        expect(wrapper.emitted('reset')).toHaveLength(1)
    })

    it('annule sans réinitialiser le score', async () => {
        const wrapper = mountHeader(30)
        await clickScore(wrapper)
        await buttonByText(wrapper, 'Annuler').trigger('click')
        expect(wrapper.emitted('reset')).toBeUndefined()
    })
})

describe('ConfirmModal', () => {
    const mountModal = (props = {}) => mount(ConfirmModal, {
        props: {
            open: true,
            title: 'Réinitialiser le score ?',
            message: 'Tu as 70 points.',
            confirmLabel: 'Remettre à 0',
            ...props,
        },
        global: { stubs: { teleport: true } },
    })

    it('propose un annulation rouge et une confirmation verte', () => {
        const buttons = mountModal().findAll('button')
        const annuler = buttons.find((b) => b.text().includes('Annuler'))
        const confirmer = buttons.find((b) => b.text().includes('Remettre à 0'))
        expect(annuler.classes()).toContain('bg-rose-600')
        expect(confirmer.classes()).toContain('bg-emerald-500')
    })

    it('émet confirm et ferme au clic sur la confirmation', async () => {
        const wrapper = mountModal()
        const confirmer = wrapper.findAll('button').find((b) => b.text().includes('Remettre à 0'))
        await confirmer.trigger('click')
        expect(wrapper.emitted('confirm')).toHaveLength(1)
    })
})
