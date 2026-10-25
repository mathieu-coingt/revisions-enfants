import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import IconGlyph from '../../src/components/IconGlyph.vue'

describe('IconGlyph', () => {
    it('dessine une coche pleine (sans cercle) pour « check-solid »', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'check-solid' } })
        const svg = wrapper.find('svg')
        expect(svg.attributes('fill')).toBe('currentColor')
        expect(svg.attributes('stroke')).toBe('none')
        expect(wrapper.find('path').attributes('d')).toContain('M9 16.17')
    })

    it('dessine une coche en contour pour « check »', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'check' } })
        const svg = wrapper.find('svg')
        expect(svg.attributes('fill')).toBe('none')
        expect(svg.attributes('stroke')).toBe('currentColor')
    })

    it('reste invisible pour les lecteurs d’écran', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'check-solid' } })
        expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
    })
})
