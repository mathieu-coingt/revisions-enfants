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

    it('remplit les barres inactives des niveaux avec une faible opacité (pas de contour)', () => {
        const wrapper = mount(IconGlyph, { props: { name: 'bars-1' } })
        const paths = wrapper.findAll('path')
        expect(paths).toHaveLength(3)
        // barre active : pleine, opacité 1
        expect(paths[0].attributes('fill')).toBe('currentColor')
        expect(paths[0].attributes('stroke')).toBe('none')
        expect(paths[0].attributes('opacity')).toBe('1')
        // barres inactives : pleines mais atténuées
        expect(paths[1].attributes('fill')).toBe('currentColor')
        expect(paths[1].attributes('stroke')).toBe('none')
        expect(Number(paths[1].attributes('opacity'))).toBeLessThan(1)
        expect(Number(paths[2].attributes('opacity'))).toBeLessThan(1)
    })

    it('a une barre active de plus à chaque niveau (bars-2, bars-3)', () => {
        const count = (name) => mount(IconGlyph, { props: { name } }).findAll('path')
            .filter((p) => Number(p.attributes('opacity')) === 1).length
        expect(count('bars-1')).toBe(1)
        expect(count('bars-2')).toBe(2)
        expect(count('bars-3')).toBe(3)
    })
})
