import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import TaoTree from '../src/components/TaoTree.vue';
import type { TaoTreeNode } from '../src/tree';

const items: TaoTreeNode[] = [
    { id: 'land', label: 'Elven', description: 'Kingdom', children: [{ id: 'city', label: 'Harbour' }] },
    { id: 'isle', label: 'Island', hint: 'unnamed' },
];

const wrappers: VueWrapper[] = [];
afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
});

function make(slots: Record<string, string> = {}) {
    const w = mount(TaoTree, { props: { items, expanded: ['land'] }, slots, attachTo: document.body });
    wrappers.push(w);
    return w;
}
const row = (w: VueWrapper, label: string) => w.findAll('[role="treeitem"]').find((r) => r.text().includes(label))!;

describe('TaoTree #suffix', () => {
    it('draws a mark at the end of the row, after the label and the hint, before the actions', () => {
        const w = make({
            suffix: '<template #suffix="{ node }"><i v-if="node.id !== \'city\'">draft</i></template>',
            actions: '<template #actions><button>x</button></template>',
        });
        const r = row(w, 'Island');
        const parts = [...r.element.children].map((el) => el.className);
        const at = (cls: string) => parts.findIndex((c) => c.includes(cls));
        expect(at('tao-tree__suffix')).toBeGreaterThan(at('tao-tree__hint'));
        expect(at('tao-tree__suffix')).toBeLessThan(at('tao-tree__actions'));
        expect(r.find('.tao-tree__suffix i').text()).toBe('draft');
        expect(row(w, 'Elven').find('.tao-tree__suffix i').exists()).toBe(true);
    });

    it('a row the slot draws nothing for gets no span, so no gap', () => {
        const w = make({ suffix: '<template #suffix="{ node }"><i v-if="node.id !== \'city\'">draft</i></template>' });
        expect(row(w, 'Harbour').find('.tao-tree__suffix').exists()).toBe(false);
        expect(row(w, 'Island').find('.tao-tree__suffix').exists()).toBe(true);
    });

    it('without the slot there is no span', () => {
        const w = make();
        expect(w.find('.tao-tree__suffix').exists()).toBe(false);
    });
});
