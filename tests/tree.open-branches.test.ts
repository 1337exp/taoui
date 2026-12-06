import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import TaoTree from '../src/components/TaoTree.vue';
import type { TaoTreeNode } from '../src/tree';

const items: TaoTreeNode[] = [
    { id: 'land', label: 'Kingdom', children: [{ id: 'city', label: 'Harbour' }] },
    { id: 'isle', label: 'Island' },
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
const opened = (w: VueWrapper) => (w.emitted('open') ?? []).map(([node]) => (node as TaoTreeNode).id);
const visible = (w: VueWrapper) => w.findAll('[role="treeitem"]').map((r) => r.text());

describe('TaoTree openBranches', () => {
    it('without it a double click on a branch opens and closes it and sends no open', async () => {
        const w = make();
        await row(w, 'Kingdom').trigger('dblclick');
        await nextTick();
        expect(opened(w)).toEqual([]);
        expect(visible(w).some((t) => t.includes('Harbour'))).toBe(true);
    });

    it('with it a double click and Enter open a branch and leave it as it was', async () => {
        const w = make({ openBranches: true });
        await row(w, 'Kingdom').trigger('dblclick');
        await row(w, 'Kingdom').trigger('keydown', { key: 'Enter' });
        await nextTick();
        expect(opened(w)).toEqual(['land', 'land']);
        expect(visible(w).some((t) => t.includes('Harbour'))).toBe(false);
    });

    it('with it the arrow and → still open the branch, and a leaf is opened as before', async () => {
        const w = make({ openBranches: true });
        await row(w, 'Kingdom').find('.tao-tree__toggle').trigger('click');
        await nextTick();
        expect(visible(w).some((t) => t.includes('Harbour'))).toBe(true);
        await row(w, 'Kingdom').trigger('keydown', { key: 'ArrowLeft' });
        await nextTick();
        expect(visible(w).some((t) => t.includes('Harbour'))).toBe(false);
        await row(w, 'Kingdom').trigger('keydown', { key: 'ArrowRight' });
        await nextTick();
        expect(visible(w).some((t) => t.includes('Harbour'))).toBe(true);
        await row(w, 'Island').trigger('dblclick');
        expect(opened(w)).toEqual(['isle']);
    });
});
