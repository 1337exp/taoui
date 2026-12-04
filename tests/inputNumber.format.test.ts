import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import TaoInputNumber from '../src/components/TaoInputNumber.vue';

// `format`: the number reads with digit groups at rest, and is a plain number while it is typed; spaces between the groups
// are taken when typed or pasted.
// `format`: число в покое читается с разрядами, а в наборе это простое число; пробелы между разрядами принимаются при наборе и вставке.

const mounted: VueWrapper[] = [];
afterEach(() => {
    while (mounted.length) mounted.pop()!.unmount();
    document.body.innerHTML = '';
});

const groups = (value: number) => value.toLocaleString('ru-RU').replace(/ /g, ' ');

function make(props: Record<string, unknown>) {
    const updates: (number | null)[] = [];
    const commits: (number | null)[] = [];
    const w = mount(TaoInputNumber, {
        attachTo: document.body,
        props: {
            ...props,
            'onUpdate:modelValue': (value: number | null) => {
                updates.push(value);
                void w.setProps({ modelValue: value });
            },
            onCommit: (value: number | null) => commits.push(value),
        },
    });
    mounted.push(w);
    return { w, input: w.find('input'), updates, commits };
}

describe('TaoInputNumber format', () => {
    it('shows the formatted number at rest and says it as aria-valuetext', () => {
        const { input } = make({ modelValue: 400000, format: groups });
        expect(input.element.value).toBe('400 000');
        expect(input.attributes('aria-valuetext')).toBe('400 000');
        expect(input.attributes('aria-valuenow')).toBe('400000');
    });

    it('holds the plain number while focused and formats again after the blur', async () => {
        const { input, commits } = make({ modelValue: 400000, format: groups });
        await input.trigger('focus');
        expect(input.element.value).toBe('400000');
        input.element.value = '1250000';
        await input.trigger('input');
        expect(input.element.value).toBe('1250000');
        await input.trigger('blur');
        expect(commits).toEqual([1250000]);
        expect(input.element.value).toBe('1 250 000');
    });

    it('takes spaces between digit groups when they are typed or pasted', async () => {
        const { input, updates } = make({ modelValue: null, format: groups, precision: 2 });
        await input.trigger('focus');
        input.element.value = '400 000,5';
        await input.trigger('input');
        expect(updates.at(-1)).toBe(400000.5);
        expect(input.element.value).toBe('400000,5');
        input.element.value = '1 000';
        await input.trigger('input');
        expect(updates.at(-1)).toBe(1000);
    });

    it('a value from outside is formatted at rest', async () => {
        const { w, input } = make({ modelValue: 5, format: groups });
        await w.setProps({ modelValue: 75000 });
        expect(input.element.value).toBe('75 000');
    });

    it('an empty field stays empty and has no aria-valuetext', () => {
        const { input } = make({ modelValue: null, format: groups, placeholder: '0' });
        expect(input.element.value).toBe('');
        expect(input.attributes('aria-valuetext')).toBeUndefined();
    });

    it('without format the field is as before', () => {
        const { input } = make({ modelValue: 400000 });
        expect(input.element.value).toBe('400000');
        expect(input.attributes('aria-valuetext')).toBeUndefined();
    });
});
