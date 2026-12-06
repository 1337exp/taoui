import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import TaoTree from '../src/components/TaoTree.vue';
import type { TaoTreeNode } from '../src/tree';

const items: TaoTreeNode[] = [
    { id: 'land', label: 'Elven', description: 'Kingdom', children: [{ id: 'city', label: 'Harbour', description: 'City' }] },
    { id: 'isle', label: 'Island', hint: 'unnamed' },
];

const wrappers: VueWrapper[] = [];
afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
});

function make(props: Record<string, unknown> = {}) {
    const w = mount(TaoTree, { props: { items, ...props }, attachTo: document.body });
    wrappers.push(w);
    return w;
}
const row = (w: VueWrapper, label: string) => w.findAll('[role="treeitem"]').find((r) => r.text().includes(label))!;

describe('TaoTreeNode description', () => {
    it('goes under the name, inside the label, with a hidden comma for a screen reader', () => {
        const w = make();
        const r = row(w, 'Elven');
        expect(r.classes()).toContain('tao-tree__row--described');
        const label = r.find('.tao-tree__label');
        expect(label.classes()).toContain('tao-tree__label--described');
        expect(label.find('.tao-tree__name').text()).toBe('Elven');
        expect(label.find('.tao-tree__description').text()).toBe(', Kingdom');
        expect(label.find('.tao-tree__description .tao-sr-only').exists()).toBe(true);
    });

    it('a row without it is as before: one line, the hint after the name', () => {
        const w = make();
        const r = row(w, 'Island');
        expect(r.classes()).not.toContain('tao-tree__row--described');
        expect(r.find('.tao-tree__label').text()).toBe('Island');
        expect(r.find('.tao-tree__name').exists()).toBe(false);
        expect(r.find('.tao-tree__hint').text()).toBe(', unnamed');
    });

    it('the label slot fills the name and the description stays under it', () => {
        const w = mount(TaoTree, {
            props: { items },
            slots: { label: '<template #label="{ node }"><b>{{ node.label.toUpperCase() }}</b></template>' },
            attachTo: document.body,
        });
        wrappers.push(w);
        const label = row(w, 'ELVEN').find('.tao-tree__label');
        expect(label.find('.tao-tree__name b').text()).toBe('ELVEN');
        expect(label.find('.tao-tree__description').text()).toBe(', Kingdom');
    });
});
