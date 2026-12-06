import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TaoDivider from '../src/components/TaoDivider.vue';
// @ts-expect-error Vite `?raw` import: the component source as text
import source from '../src/components/TaoDivider.vue?raw';

describe('TaoDivider wavy', () => {
    it('is a separator with a line, and with a caption it has a line on each side', () => {
        const bare = mount(TaoDivider, { props: { variant: 'wavy' } });
        expect(bare.attributes('role')).toBe('separator');
        expect(bare.classes()).toContain('tao-divider--wavy');
        expect(bare.findAll('.tao-divider__line')).toHaveLength(1);

        const labeled = mount(TaoDivider, { props: { variant: 'wavy', text: 'New' } });
        expect(labeled.classes()).toContain('tao-divider--labeled');
        expect(labeled.findAll('.tao-divider__line')).toHaveLength(2);
        expect(labeled.find('.tao-divider__text').text()).toBe('New');
    });

    it('takes the caption from the slot too, and keeps fade', () => {
        const wrapper = mount(TaoDivider, { props: { variant: 'wavy', fade: true }, slots: { default: 'Today' } });
        expect(wrapper.find('.tao-divider__text').text()).toBe('Today');
        expect(wrapper.classes()).toContain('tao-divider--fade');
    });

    it('draws the wave with a mask on a pseudo-element, in a token colour, so fade (a mask on the line) still works', () => {
        const rule = source.match(/\.tao-divider--wavy \.tao-divider__line::before\s*\{[^}]*\}/)?.[0] ?? '';
        expect(rule).toContain('var(--tao-color-text-muted)');
        expect(rule).toMatch(/mask:\s*url\(/);
        expect(rule).toContain('repeat-x');
        // the line itself carries no wave mask: the fade rules own `mask` there / на самой линии маски волны нет
        const line = source.match(/\.tao-divider--wavy \.tao-divider__line\s*\{[^}]*\}/)?.[0] ?? '';
        expect(line).not.toContain('mask');
    });
});
