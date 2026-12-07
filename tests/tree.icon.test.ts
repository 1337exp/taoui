import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import TaoTree from '../src/components/TaoTree.vue';
import type { TaoTreeNode } from '../src/tree';

const items: TaoTreeNode[] = [
    { id: 'group', label: 'Main', children: [{ id: 'hero', label: 'Tarven' }] },
    { id: 'file', label: 'Notes', icon: 'tao-file' },
];

const wrappers: VueWrapper[] = [];
afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
});

function make(slots: Record<string, string> = {}) {
    const w = mount(TaoTree, { props: { items, expanded: ['group'] }, slots, attachTo: document.body });
    wrappers.push(w);
    return w;
}
const row = (w: VueWrapper, label: string) => w.findAll('[role="treeitem"]').find((r) => r.text().includes(label))!;

describe('TaoTree #icon', () => {
    it('a row the slot draws nothing for falls back to its own icon, or gets no span (an avatar for a person, nothing for a group)', () => {
        const w = make({ icon: '<template #icon="{ node }"><b v-if="node.id === \'hero\'">T</b></template>' });
        expect(row(w, 'Tarven').find('.tao-tree__icon b').text()).toBe('T');
        expect(row(w, 'Main').find('.tao-tree__icon').exists()).toBe(false);
        expect(row(w, 'Notes').find('.tao-tree__icon svg').exists()).toBe(true);
    });

    it('without the slot only a node with an icon gets one', () => {
        const w = make();
        expect(row(w, 'Notes').find('.tao-tree__icon').exists()).toBe(true);
        expect(row(w, 'Tarven').find('.tao-tree__icon').exists()).toBe(false);
    });
});
