import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import TaoTagInput from '../src/components/TaoTagInput.vue';
import { setTaoLocale, localeEn, localeRu } from '../src/locale';

// 6.10.0: TaoTagInput, a field where typed words become TaoTag plates. / Поле, где набранные слова становятся плашками TaoTag.

const wrappers: VueWrapper[] = [];
function make(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
    const w: VueWrapper = mount(TaoTagInput, {
        props: { modelValue: [], 'onUpdate:modelValue': (v: unknown) => void w.setProps({ modelValue: v as never }), ...props } as never,
        attrs,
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

async function type(w: VueWrapper, value: string) {
    await w.find('input').setValue(value);
}
async function key(w: VueWrapper, name: string) {
    await w.find('input').trigger('keydown', { key: name });
    await nextTick();
}
async function paste(w: VueWrapper, text: string) {
    const input = w.find('input').element as HTMLInputElement;
    const event = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
    input.dispatchEvent(event);
    await nextTick();
    return event;
}

describe('TaoTagInput: adding', () => {
    it('Enter adds the typed tag and empties the input', async () => {
        const w = make();
        await type(w, '  Elves ');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['Elves']);
        expect(tags(w)).toEqual(['Elves']);
        expect((w.find('input').element as HTMLInputElement).value).toBe('');
    });

    it('a comma key adds the tag', async () => {
        const w = make();
        await type(w, 'Dwarves');
        await key(w, ',');
        expect(model(w)).toEqual(['Dwarves']);
    });

    it('a comma typed into the text (a phone keyboard) parts it, the tail stays to type on', async () => {
        const w = make();
        await type(w, 'Elves, Orcs, Gno');
        expect(model(w)).toEqual(['Elves', 'Orcs']);
        expect((w.find('input').element as HTMLInputElement).value).toBe('Gno');
    });

    it('the lost focus adds what is left in the input', async () => {
        const w = make();
        await type(w, 'Trolls');
        await w.find('input').trigger('blur');
        expect(model(w)).toEqual(['Trolls']);
    });

    it('an empty Enter adds nothing and is left to the form', async () => {
        const w = make();
        const input = w.find('input').element;
        const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
        input.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('a paste is parted by commas and line breaks', async () => {
        const w = make({ modelValue: ['Elves'] });
        const event = await paste(w, 'Quendi,\n  Eldar \r\nelves, ,Firstborn');
        expect(event.defaultPrevented).toBe(true);
        expect(model(w)).toEqual(['Elves', 'Quendi', 'Eldar', 'Firstborn']);
    });

    it('a paste with no separator is a plain paste', async () => {
        const w = make();
        const event = await paste(w, 'Elves');
        expect(event.defaultPrevented).toBe(false);
        expect(w.emitted('update:modelValue')).toBeUndefined();
    });
});

describe('TaoTagInput: repeats and max', () => {
    it('a repeat (case ignored) is not added, the input is emptied and the screen reader hears why', async () => {
        const w = make({ modelValue: ['Elves'] });
        await type(w, 'ELVES');
        await key(w, 'Enter');
        await nextTick();
        expect(w.emitted('update:modelValue')).toBeUndefined();
        expect((w.find('input').element as HTMLInputElement).value).toBe('');
        expect(w.find('[role="status"]').text()).toBe('Tag “ELVES” is already there');
        expect(w.find('.tao-tag-input__tag--repeated').exists()).toBe(true);
    });

    it('max: no more tags than it; what did not fit stays in the input', async () => {
        const w = make({ modelValue: ['a'], max: 2 });
        await paste(w, 'b, c, d');
        await nextTick();
        expect(model(w)).toEqual(['a', 'b']);
        expect((w.find('input').element as HTMLInputElement).value).toBe('c, d');
        expect(w.find('[role="status"]').text()).toBe('No more than 2 tags');
    });
});

describe('TaoTagInput: removing and the keys', () => {
    it('the cross removes its tag and names it', async () => {
        const w = make({ modelValue: ['Elves', 'Orcs'] });
        const crosses = w.findAll('.tao-tag__close');
        expect(crosses[1]!.attributes('aria-label')).toBe('Remove tag “Orcs”');
        expect(crosses[1]!.attributes('tabindex')).toBe('-1');
        await crosses[0]!.trigger('click');
        expect(model(w)).toEqual(['Orcs']);
    });

    it('Backspace in an empty input selects the last tag first, the next one removes it', async () => {
        const w = make({ modelValue: ['Elves', 'Orcs'] });
        await key(w, 'Backspace');
        expect(model(w)).toEqual(['Elves', 'Orcs']);
        expect(w.findAll('.tao-tag-input__tag')[1]!.classes()).toContain('tao-tag-input__tag--selected');
        await key(w, 'Backspace');
        expect(model(w)).toEqual(['Elves']);
        expect(w.find('.tao-tag-input__tag--selected').exists()).toBe(false);
    });

    it('Backspace with text in the input edits the text only', async () => {
        const w = make({ modelValue: ['Elves'] });
        await type(w, 'Or');
        await key(w, 'Backspace');
        expect(w.find('.tao-tag-input__tag--selected').exists()).toBe(false);
        expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('the arrows walk the tags, Delete removes the selected one', async () => {
        const w = make({ modelValue: ['a', 'b', 'c'] });
        const selectedIndex = () => w.findAll('.tao-tag-input__tag').findIndex((t) => t.classes('tao-tag-input__tag--selected'));
        await key(w, 'ArrowLeft');
        expect(selectedIndex()).toBe(2);
        await key(w, 'ArrowLeft');
        await key(w, 'ArrowLeft');
        await key(w, 'ArrowLeft');
        expect(selectedIndex()).toBe(0);
        await key(w, 'ArrowRight');
        expect(selectedIndex()).toBe(1);
        await key(w, 'Delete');
        expect(model(w)).toEqual(['a', 'c']);
        await key(w, 'ArrowLeft');
        await key(w, 'ArrowRight');
        expect(selectedIndex()).toBe(-1);
    });

    it('a selected tag is told to the screen reader', async () => {
        const w = make({ modelValue: ['Elves'] });
        await key(w, 'Backspace');
        await nextTick();
        expect(w.find('[role="status"]').text()).toBe('Tag “Elves” selected. Backspace or Delete removes it');
    });
});

describe('TaoTagInput: disabled and readOnly', () => {
    it.each([['disabled'], ['readOnly']])('%s: no crosses, the keys, a paste and a blur change nothing', async (prop) => {
        const w = make({ modelValue: ['Elves'], [prop]: true });
        expect(w.find('.tao-tag__close').exists()).toBe(false);
        await key(w, 'Backspace');
        await key(w, 'Backspace');
        await paste(w, 'a, b');
        await w.find('input').trigger('blur');
        expect(w.emitted('update:modelValue')).toBeUndefined();
        expect(model(w)).toEqual(['Elves']);
    });

    it('readOnly keeps the input focusable (readonly, not disabled); disabled turns it off', () => {
        const ro = make({ readOnly: true }).find('input');
        expect(ro.attributes('readonly')).toBeDefined();
        expect(ro.attributes('disabled')).toBeUndefined();
        expect(make({ disabled: true }).find('input').attributes('disabled')).toBeDefined();
    });
});

describe('TaoTagInput: the field', () => {
    it('aria-label reaches the input, class the wrapper; the placeholder shows only with no tags', () => {
        const w = make({ placeholder: 'Other names' }, { 'aria-label': 'Other names', class: 'mine' });
        expect(w.find('input').attributes('aria-label')).toBe('Other names');
        expect(w.classes()).toContain('mine');
        expect(w.find('input').attributes('placeholder')).toBe('Other names');
        expect(make({ modelValue: ['a'], placeholder: 'x' }).find('input').attributes('placeholder')).toBeUndefined();
    });

    it('name sends the tags through a hidden input, joined by commas', () => {
        const w = make({ modelValue: ['a', 'b'], name: 'names' });
        expect(w.find('input.tao-sr-only').attributes('name')).toBe('names');
        expect((w.find('input.tao-sr-only').element as HTMLInputElement).value).toBe('a,b');
    });

    it('size goes on the root, the list of tags is named by the locale', () => {
        setTaoLocale(localeRu);
        const w = make({ modelValue: ['a'], size: 'small' });
        expect(w.classes()).toContain('tao-size-small');
        expect(w.find('ul').attributes('aria-label')).toBe('Метки');
        expect(w.find('.tao-tag__close').attributes('aria-label')).toBe('Убрать метку «a»');
    });
});

describe('TaoTagInput: suggestions', () => {
    const suggestions = ['Elves', 'High Elves', 'Dwarves'];
    const options = () => [...document.body.querySelectorAll<HTMLElement>('[role="option"]')];

    it('typing shows the matching ones, without those already there', async () => {
        const w = make({ modelValue: ['Elves'], suggestions });
        expect(w.find('input').attributes('role')).toBe('combobox');
        await type(w, 'elv');
        await nextTick();
        expect(options().map((o) => o.textContent)).toEqual(['High Elves']);
        expect(w.find('input').attributes('aria-expanded')).toBe('true');
    });

    it('ArrowDown and Enter pick a suggestion with its own spelling', async () => {
        const w = make({ suggestions });
        await type(w, 'dw');
        await key(w, 'ArrowDown');
        expect(w.find('input').attributes('aria-activedescendant')).toBe(options()[0]!.id);
        await key(w, 'Enter');
        expect(model(w)).toEqual(['Dwarves']);
        expect(options()).toEqual([]);
    });

    it('a typed text that matches a suggestion takes its spelling', async () => {
        const w = make({ suggestions });
        await type(w, 'high elves');
        await key(w, 'Enter');
        expect(model(w)).toEqual(['High Elves']);
    });

    it('a click picks it', async () => {
        const w = make({ suggestions });
        await type(w, 'e');
        await nextTick();
        options()[1]!.click();
        await nextTick();
        expect(model(w)).toEqual(['High Elves']);
    });

    it('without suggestions the input is a plain text field', () => {
        const w = make();
        expect(w.find('input').attributes('role')).toBeUndefined();
        expect(w.find('input').attributes('aria-expanded')).toBeUndefined();
    });
});
