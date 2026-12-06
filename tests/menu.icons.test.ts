import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import TaoMenu from '../src/components/TaoMenu.vue';
import type { TaoMenuItem } from '../src/menu';

const wrappers: VueWrapper[] = [];

afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
});

async function open(items: TaoMenuItem[]) {
    const w = mount(TaoMenu, { props: { items, open: true, anchor: { x: 10, y: 10 } }, attachTo: document.body });
    wrappers.push(w);
    await nextTick();
    await nextTick();
    return [...document.querySelectorAll<HTMLElement>('.tao-menu__item')];
}

describe('TaoMenu: labels start on one line', () => {
    it('an entry without an icon keeps an empty place when others have one', async () => {
        const rows = await open([
            { id: 'open', label: 'Open', shortcut: 'Enter' },
            { id: 'copy', label: 'Duplicate', icon: 'tao-copy' },
            { type: 'separator' },
            { id: 'delete', label: 'Delete', icon: 'tao-trash' },
        ]);
        const blank = rows[0].querySelector('.tao-menu__icon--blank');
        expect(blank).not.toBeNull();
        expect(blank!.getAttribute('aria-hidden')).toBe('true');
        expect(rows[0].firstElementChild).toBe(blank);
        expect(rows[1].querySelector('.tao-menu__icon--blank')).toBeNull();
        expect(rows[1].querySelector('.tao-menu__icon')).not.toBeNull();
    });

    it('a menu without icons has no empty places', async () => {
        const rows = await open([
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' },
        ]);
        expect(document.querySelector('.tao-menu__icon--blank')).toBeNull();
        expect(rows).toHaveLength(2);
    });
});
