import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ExerciseToolbar from '../../src/components/ExerciseToolbar.vue'

describe('barre d’outils d’un exercice', () => {
    it('affiche « Mode personnalisé » en violet, comme sur l’écran des niveaux', () => {
        const wrapper = mount(ExerciseToolbar, { props: { newLabel: 'Nouvelle addition' } })
        const custom = wrapper.findAll('button').find(button => button.text().includes('Mode personnalisé'))

        expect(custom.classes()).toContain('bg-purple-600')
        expect(custom.classes()).not.toContain('bg-amber-500')
    })
})
