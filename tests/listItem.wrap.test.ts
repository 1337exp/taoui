import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TaoListItem from '../src/components/TaoListItem.vue';
// @ts-expect-error Vite `?raw` import: the component as text
import source from '../src/components/TaoListItem.vue?raw';

const css = [...(source as string).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const rule = (selector: string): string => {
    const at = css.indexOf(`${selector} {`) >= 0 ? css.indexOf(`${selector} {`) : css.indexOf(`${selector},`);
    expect(at, selector).toBeGreaterThanOrEqual(0);
    return css.slice(at, css.indexOf('}', at));
};

describe('TaoListItem wrap', () => {
    it('is off by default: one line with an ellipsis, as before', () => {
        const w = mount(TaoListItem, { props: { title: 'Глава третья', description: 'Ещё пишется: точно в книгу?' } });
        expect(w.classes()).not.toContain('tao-list-item--wrap');
        expect(rule('.tao-list-item__description')).toMatch(/white-space:\s*nowrap/);
        w.unmount();
    });

    it('lets the title and the description wrap, the marks at the first line', () => {
        const w = mount(TaoListItem, { props: { wrap: true, title: 'Глава третья', description: 'Ещё пишется: точно в книгу?' }, slots: { prefix: '<b>глянь</b>' } });
        expect(w.classes()).toContain('tao-list-item--wrap');
        expect(w.find('.tao-list-item__description').text()).toBe('Ещё пишется: точно в книгу?');
        const text = rule('.tao-list-item--wrap .tao-list-item__title');
        expect(text).toMatch(/white-space:\s*normal/);
        expect(text).toMatch(/overflow-wrap:\s*anywhere/);
        expect(css).toMatch(/\.tao-list-item--wrap \.tao-list-item__hit\s*\{\s*align-items:\s*flex-start/);
        w.unmount();
    });
});
