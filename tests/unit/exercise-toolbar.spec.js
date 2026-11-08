import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ExerciseToolbar from '../../src/components/ExerciseToolbar.vue'

const labels = wrapper => wrapper.findAll('button').map(button => button.text().trim())
const button = (wrapper, label) => wrapper.findAll('button').find(b => b.text().includes(label))

describe('barre d’outils d’un exercice', () => {
    it('propose « Nouvelle … », « Recommencer » et « Changer de niveau », sans « Mode personnalisé »', () => {
        const wrapper = mount(ExerciseToolbar, { props: { newLabel: 'Nouvelle addition' } })

        expect(labels(wrapper)).toEqual(['Nouvelle addition', 'Recommencer', 'Changer de niveau'])
        expect(wrapper.text()).not.toContain('Mode personnalisé')
    })

    it('masque « Recommencer » quand showRestart est faux (jeu de tables)', () => {
        const wrapper = mount(ExerciseToolbar, { props: { newLabel: 'Nouvelle partie', showRestart: false } })

        expect(labels(wrapper)).toEqual(['Nouvelle partie', 'Changer de niveau'])
    })

    it('« Changer de niveau » est le CTA indigo plein', () => {
        const wrapper = mount(ExerciseToolbar)

        expect(button(wrapper, 'Changer de niveau').classes()).toContain('bg-indigo-600')
    })

    it.each([
        ['Nouvel exercice', 'new'],
        ['Recommencer', 'restart'],
        ['Changer de niveau', 'levels'],
    ])('« %s » émet « %s »', async (label, event) => {
        const wrapper = mount(ExerciseToolbar)

        await button(wrapper, label).trigger('click')

        expect(wrapper.emitted(event)).toHaveLength(1)
    })
})
