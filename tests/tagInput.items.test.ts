import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import TaoTagInput from '../src/components/TaoTagInput.vue';
import { setTaoLocale, localeEn, localeRu } from '../src/locale';

// 6.14.0: TaoTagInput with items: references instead of words. / Ссылки вместо слов.

const races = [
    { id: 'hum', label: 'Humans of the coast' },
    { id: 'dwa', label: 'Dwarves' },
    { id: 'elf', label: 'Wood elves' },
    { id: 'old', label: 'Old ones', disabled: true },
];

const wrappers: VueWrapper[] = [];
function make(props: Record<string, unknown> = {}) {
    const w: VueWrapper = mount(TaoTagInput, {
        props: { modelValue: [], items: races, 'onUpdate:modelValue': (v: unknown) => void w.setProps({ modelValue: v as never }), ...props } as never,
        attachTo: document.body,
    });
    wrappers.push(w);
    return w;
}
afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
    setTaoLocale(localeEn);
});

const tags = (w: VueWrapper) => w.findAll('.tao-tag-input__tag .tao-tag__text').map((t) => t.text());
const model = (w: VueWrapper) => (w.props() as Record<string, unknown>).modelValue as string[];
const options = () => [...document.querySelectorAll('.tao-tag-input__option')].map((o) => o.textContent?.trim());

async function type(w: VueWrapper, value: string) {
    await w.find('input').setValue(value);
    await nextTick();
}
async function key(w: VueWrapper, name: string) {
    await w.find('input').trigger('keydown', { key: name });
    await nextTick();
}

describe('TaoTagInput items', () => {
    it('keeps ids in the model and shows the labels', () => {
        const w = make({ modelValue: ['dwa', 'hum'] });
        expect(tags(w)).toEqual(['Dwarves', 'Humans of the coast']);
        expect(w.find('.tao-tag__close').attributes('aria-label')).toContain('Dwarves');
    });

    it('a press on the input lists every item not taken and not disabled', async () => {
        make({ modelValue: ['dwa'] });
        const w = wrappers[0]!;
        await w.find('input').trigger('click');
        await nextTick();
        expect(options()).toEqual(['Humans of the coast', 'Wood elves']);
    });

    it('typing filters by the label; Enter on an option adds its id', async () => {
        const w = make();
        await type(w, 'elv');
        expect(options()).toEqual(['Wood elves']);
        await key(w, 'ArrowDown');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['elf']);
        expect(tags(w)).toEqual(['Wood elves']);
    });

    it('Enter on a typed name of an item adds it; a free text is not a tag', async () => {
        const w = make();
        await type(w, 'dwarves');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['dwa']);
        await type(w, 'Sea folk');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['dwa']);
        expect(w.emitted('create')).toBeUndefined();
    });

    it('a comma is part of a name, not a separator', async () => {
        const w = make();
        await type(w, 'Humans, of');
        expect(model(w)).toEqual([]);
        expect((w.find('input').element as HTMLInputElement).value).toBe('Humans, of');
    });

    it('allowCreate: the «Add …» row and Enter send create with the text, leaving the field does not', async () => {
        const w = make({ allowCreate: true });
        await type(w, 'Sea folk');
        expect(options()).toEqual(['Add “Sea folk”']);
        await key(w, 'Enter');
        expect(w.emitted('create')).toEqual([['Sea folk']]);
        expect(model(w)).toEqual([]);
        await type(w, 'Sky folk');
        await w.find('input').trigger('blur');
        expect(w.emitted('create')).toEqual([['Sea folk']]);
        expect((w.find('input').element as HTMLInputElement).value).toBe('');
    });

    it('no «Add …» row for a name that is already an item', async () => {
        make({ allowCreate: true });
        const w = wrappers[0]!;
        await type(w, 'Dwarves');
        expect(options()).toEqual(['Dwarves']);
    });

    it('an id with no item is a quiet «Not found» tag that can be removed', async () => {
        setTaoLocale(localeRu);
        const w = make({ modelValue: ['gone', 'dwa'] });
        expect(tags(w)).toEqual(['Не найдено', 'Dwarves']);
        const missing = w.findAll('.tao-tag-input__tag')[0]!;
        expect(missing.classes()).toContain('tao-tag-input__tag--missing');
        await missing.find('.tao-tag__close').trigger('click');
        expect(model(w)).toEqual(['dwa']);
    });

    it('an item picked twice flashes the tag instead of a repeat; max holds', async () => {
        const w = make({ modelValue: ['dwa'], max: 1 });
        await type(w, 'Dwarves');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['dwa']);
        expect(w.find('.tao-tag-input__tag--repeated').exists()).toBe(true);
        await type(w, 'Wood elves');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['dwa']);
    });

    it('without items it stays a field of words', async () => {
        const w = make({ items: undefined, suggestions: ['Dwarves'] });
        await type(w, 'a, b');
        expect(model(w)).toEqual(['a']);
    });
});
