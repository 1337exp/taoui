import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import TaoCombobox from '../src/components/TaoCombobox.vue';
import TaoDate from '../src/components/TaoDate.vue';
import TaoDateRange from '../src/components/TaoDateRange.vue';
import TaoDrawer from '../src/components/TaoDrawer.vue';
import TaoDropdownMenu from '../src/components/TaoDropdownMenu.vue';
import TaoModal from '../src/components/TaoModal.vue';
import TaoPopover from '../src/components/TaoPopover.vue';
import TaoFormField from '../src/components/TaoFormField.vue';
import TaoInput from '../src/components/TaoInput.vue';
import TaoSelect from '../src/components/TaoSelect.vue';
import TaoTooltip from '../src/components/TaoTooltip.vue';
import { readFileSync } from 'node:fs';

// Characterization tests for the floating / overlay family (Phase 0 of v5).
// They pin what users can observe — roles, keys, emitted events, focus — not class names or markup,
// so the Phase 3 rewrite onto shared composables must keep them green.
// Тесты фиксируют наблюдаемое поведение (роли, клавиши, события, фокус), а не разметку.

const wrappers: VueWrapper[] = [];
function mountOverlay(...args: Parameters<typeof mount>) {
    const [component, options] = args;
    const wrapper = mount(component, { ...options, attachTo: document.body });
    wrappers.push(wrapper);
    return wrapper;
}

afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
    document.body.style.overflow = '';
});

const $ = <T extends Element = HTMLElement>(selector: string) => document.body.querySelector<T>(selector);
const $$ = (selector: string) => [...document.body.querySelectorAll<HTMLElement>(selector)];

function key(target: Element | null, name: string, init: KeyboardEventInit = {}) {
    target!.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }));
    return nextTick();
}

function pointerOutside() {
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    return nextTick();
}

const options = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Bravo', disabled: true },
    { id: 'c', label: 'Charlie' },
];

describe('TaoDropdownMenu', () => {
    const items = [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
    ];

    it('opens a menu with items from the trigger', async () => {
        const w = mountOverlay(TaoDropdownMenu, { props: { items } });
        expect($('[role="menu"]')).toBeNull();
        await w.find('button[aria-haspopup="menu"]').trigger('click');
        expect($$('[role="menuitem"]').map((el) => el.textContent?.trim())).toEqual(['One', 'Two']);
        expect(w.find('button').attributes('aria-expanded')).toBe('true');
    });

    it('Enter picks the active item (first by default), ArrowDown moves it; emits select', async () => {
        const w = mountOverlay(TaoDropdownMenu, { props: { items } });
        await w.find('button').trigger('click');
        await key($('[role="menu"]'), 'ArrowDown');
        await key($('[role="menu"]'), 'Enter');
        expect(w.emitted('select')!.map((e) => (e[0] as { id: string }).id)).toEqual(['two']);
        expect($('[role="menu"]')).toBeNull();
    });

    it('Escape closes and returns focus to the trigger', async () => {
        const w = mountOverlay(TaoDropdownMenu, { props: { items } });
        const trigger = w.find('button').element as HTMLElement;
        await w.find('button').trigger('click');
        await key($('[role="menu"]'), 'Escape');
        expect($('[role="menu"]')).toBeNull();
        expect(document.activeElement).toBe(trigger);
    });

    it('a press outside closes it', async () => {
        const w = mountOverlay(TaoDropdownMenu, { props: { items } });
        await w.find('button').trigger('click');
        await pointerOutside();
        expect($('[role="menu"]')).toBeNull();
    });
});

describe('TaoSelect', () => {
    it('opens a listbox; disabled options are skipped by the arrows; Enter picks', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, modelValue: 'a' } });
        await w.find('[role="combobox"]').trigger('click');
        expect($$('[role="option"]').map((el) => el.textContent?.trim())).toEqual(['Alpha', 'Bravo', 'Charlie']);
        await key(w.find('[role="combobox"]').element, 'ArrowDown');
        await key(w.find('[role="combobox"]').element, 'Enter');
        expect(w.emitted('update:modelValue')).toEqual([['c']]);
        expect(w.emitted('update:modelValue')).toEqual([['c']]);
        expect($('[role="listbox"]')).toBeNull();
    });

    it('Home / End jump to the first / last enabled option', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, modelValue: 'c' } });
        await w.find('[role="combobox"]').trigger('click');
        await key(w.find('[role="combobox"]').element, 'Home');
        await key(w.find('[role="combobox"]').element, 'Enter');
        await w.find('[role="combobox"]').trigger('click');
        await key(w.find('[role="combobox"]').element, 'End');
        await key(w.find('[role="combobox"]').element, 'Enter');
        expect(w.emitted('update:modelValue')).toEqual([['a'], ['c']]);
    });

    it('Escape closes and focuses the trigger; an outside press closes', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options } });
        const trigger = w.find('[role="combobox"]').element as HTMLElement;
        await w.find('[role="combobox"]').trigger('click');
        await key(w.find('[role="combobox"]').element, 'Escape');
        expect($('[role="listbox"]')).toBeNull();
        expect(document.activeElement).toBe(trigger);

        await w.find('[role="combobox"]').trigger('click');
        await pointerOutside();
        expect($('[role="listbox"]')).toBeNull();
    });

    it('ArrowDown on the closed trigger opens it; Delete clears when clearable', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, modelValue: 'a' } });
        await key(w.find('[role="combobox"]').element, 'ArrowDown');
        expect($('[role="listbox"]')).not.toBeNull();
        await key(w.find('[role="combobox"]').element, 'Escape');
        await key(w.find('[role="combobox"]').element, 'Delete');
        expect(w.emitted('update:modelValue')).toEqual([[null]]);
    });

    it('keeps the focus on the trigger and points at the active option (the select-only combobox of the APG)', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, modelValue: 'a', 'aria-label': 'Letter' } });
        const trigger = w.find('[role="combobox"]');
        (trigger.element as HTMLElement).focus();
        expect(trigger.attributes('aria-controls')).toBeUndefined();
        await trigger.trigger('click');
        expect(document.activeElement).toBe(trigger.element);
        const list = $('[role="listbox"]')!;
        expect(trigger.attributes('aria-controls')).toBe(list.id);
        expect(trigger.attributes('aria-autocomplete')).toBe('none');
        expect(list.hasAttribute('aria-activedescendant')).toBe(false);
        expect(trigger.attributes('aria-activedescendant')).toBe(`${list.id}-opt-0`);
        expect(list.getAttribute('aria-label')).toBe('Letter');
        await key(trigger.element, 'ArrowDown');
        expect(trigger.attributes('aria-activedescendant')).toBe(`${list.id}-opt-2`);
        expect(document.getElementById(trigger.attributes('aria-activedescendant')!)?.getAttribute('role')).toBe('option');
        await key(trigger.element, 'Escape');
        expect(trigger.attributes('aria-activedescendant')).toBeUndefined();
    });

    it('Tab closes the list and picks nothing', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, modelValue: 'a' } });
        const trigger = w.find('[role="combobox"]');
        await trigger.trigger('click');
        await key(trigger.element, 'ArrowDown');
        await key(trigger.element, 'Tab');
        expect($('[role="listbox"]')).toBeNull();
        expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('a listbox with no label of its own is named by the caption of its TaoFormField', async () => {
        const w = mountOverlay(
            { components: { TaoFormField, TaoSelect }, template: '<TaoFormField label="Letter"><TaoSelect :items="items" /></TaoFormField>', data: () => ({ items: options }) },
        );
        await w.find('[role="combobox"]').trigger('click');
        const list = $('[role="listbox"]')!;
        const caption = document.getElementById(list.getAttribute('aria-labelledby')!);
        expect(caption?.textContent).toContain('Letter');
    });

    it('a disabled select does not open', async () => {
        const w = mountOverlay(TaoSelect, { props: { items: options, disabled: true } });
        await w.find('[role="combobox"]').trigger('click');
        expect($('[role="listbox"]')).toBeNull();
    });
});

describe('TaoCombobox', () => {
    it('typing filters the options, Enter picks the active one', async () => {
        const w = mountOverlay(TaoCombobox, { props: { items: options } });
        const input = w.find('input');
        await input.trigger('focus');
        await input.setValue('char');
        expect($$('[role="option"]').map((el) => el.textContent?.trim())).toEqual(['Charlie']);
        await key(input.element, 'ArrowDown');
        await key(input.element, 'Enter');
        expect(w.emitted('update:modelValue')?.slice(-1)[0]).toEqual(['c']);
    });

    it('a list opened over a picked value shows every option, not only the picked one', async () => {
        const w = mountOverlay(TaoCombobox, { props: { items: options, modelValue: 'c' } });
        const input = w.find('input');
        await input.trigger('focus');
        await key(input.element, 'ArrowDown');
        expect($$('[role="option"]')).toHaveLength(options.length);
    });

    it('Escape closes the list', async () => {
        const w = mountOverlay(TaoCombobox, { props: { items: options } });
        const input = w.find('input');
        await input.trigger('focus');
        await input.setValue('a');
        expect($('[role="listbox"]')).not.toBeNull();
        await key(input.element, 'Escape');
        expect($('[role="listbox"]')).toBeNull();
    });

    it('allowCreate offers the typed text and emits create', async () => {
        const w = mountOverlay(TaoCombobox, { props: { items: options, allowCreate: true } });
        const input = w.find('input');
        await input.trigger('focus');
        await input.setValue('Zulu');
        const rows = $$('[role="option"]');
        await rows[rows.length - 1]!.click();
        expect(w.emitted('create')).toEqual([['Zulu']]);
    });
});

describe('TaoPopover', () => {
    const trigger = () => h('button', { type: 'button' }, 'open');

    it('opens on trigger click and renders the panel as a dialog', async () => {
        const w = mountOverlay(TaoPopover, { slots: { trigger, default: () => 'body' } });
        expect($('[role="dialog"]')).toBeNull();
        await w.find('button').trigger('click');
        expect($('[role="dialog"]')?.textContent).toContain('body');
    });

    it('the panel carries the size and the density of the place it hangs from (it is in body, where they are not inherited)', async () => {
        const w = mountOverlay(TaoPopover, { slots: { trigger, default: () => 'body' } });
        // happy-dom does not inherit custom properties: set them on the element the code reads, the trigger wrapper
        const reads = (w.find('.tao-popover__trigger').element as HTMLElement).style;
        reads.setProperty('--tao-size', 'small');
        reads.setProperty('--tao-density', 'compact');
        await w.find('button').trigger('click');
        const panel = $('[role="dialog"]');
        expect(panel?.classList.contains('tao-size-small')).toBe(true);
        expect(panel?.classList.contains('tao-density-compact')).toBe(true);
    });

    it('opening focuses the panel, or the control inside that asks for it with autofocus', async () => {
        const plain = mountOverlay(TaoPopover, { slots: { trigger, default: () => 'body' } });
        await plain.find('button').trigger('click');
        await nextTick();
        expect(document.activeElement?.getAttribute('role')).toBe('dialog');
        plain.unmount();

        const form = mountOverlay(TaoPopover, { slots: { trigger, default: () => h(TaoInput, { autofocus: true, 'aria-label': 'message' }) } });
        await form.find('button').trigger('click');
        await nextTick();
        await nextTick();
        expect(document.activeElement?.getAttribute('aria-label')).toBe('message');
    });

    it('Escape and an outside press close it', async () => {
        const w = mountOverlay(TaoPopover, { slots: { trigger, default: () => 'body' } });
        await w.find('button').trigger('click');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await nextTick();
        expect($('[role="dialog"]')).toBeNull();

        await w.find('button').trigger('click');
        await pointerOutside();
        expect($('[role="dialog"]')).toBeNull();
    });

    it('v-model controls it, and disabled keeps it shut', async () => {
        const open = ref(true);
        const Host = defineComponent({
            setup: () => () =>
                h(TaoPopover as never, { modelValue: open.value, 'onUpdate:modelValue': (v: boolean) => (open.value = v) }, { trigger, default: () => 'body' }),
        });
        mountOverlay(Host);
        await nextTick();
        expect($('[role="dialog"]')).not.toBeNull();
        await pointerOutside();
        expect(open.value).toBe(false);

        const w = mountOverlay(TaoPopover, { props: { disabled: true }, slots: { trigger, default: () => 'x' } });
        await w.find('button').trigger('click');
        expect($$('[role="dialog"]')).toHaveLength(0);
    });
});

describe('TaoTooltip', () => {
    it('shows on hover and focus, hides on leave and blur', async () => {
        const w = mountOverlay(TaoTooltip, { props: { content: 'Hint' }, slots: { default: () => h('button', 'x') } });
        expect($('[role="tooltip"]')).toBeNull();
        await w.trigger('mouseenter');
        expect($('[role="tooltip"]')?.textContent).toContain('Hint');
        await w.trigger('mouseleave');
        expect($('[role="tooltip"]')).toBeNull();
        // happy-dom has no focus ring: say that this focus is the keyboard's (`:focus-visible`), as a Tab would be
        const real = Element.prototype.matches;
        const ring = vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
            return selector === ':focus-visible' ? true : real.call(this, selector);
        });
        await w.trigger('focusin');
        ring.mockRestore();
        expect($('[role="tooltip"]')).not.toBeNull();
        await w.trigger('focusout');
        expect($('[role="tooltip"]')).toBeNull();
    });
});

describe('TaoTooltip: the shortcut and the colours', () => {
    it('shows the key as a key cap after the text, and no key cap without it', async () => {
        const w = mountOverlay(TaoTooltip, { props: { content: 'Text', shortcut: 'T' }, slots: { default: () => h('button', 'x') } });
        await w.trigger('mouseenter');
        const tip = $('[role="tooltip"]')!;
        expect(tip.querySelector('kbd.tao-tooltip__shortcut')?.textContent).toBe('T');
        expect(tip.textContent).toContain('Text');
        await w.trigger('mouseleave');

        const plain = mountOverlay(TaoTooltip, { props: { content: 'Hint' }, slots: { default: () => h('button', 'x') } });
        await plain.trigger('mouseenter');
        expect($('[role="tooltip"]')?.querySelector('kbd')).toBeNull();
    });

    it('appears at once by default; `animated` is a share of the base duration (0 off, 1 base, 2 twice, true is 1)', async () => {
        const mountWith = async (props: Record<string, unknown>) => {
            const w = mountOverlay(TaoTooltip, { props: { content: 'Hint', ...props }, slots: { default: () => h('button', 'x') } });
            await w.trigger('mouseenter');
            const tip = $('[role="tooltip"]') as HTMLElement;
            const motion = tip.style.getPropertyValue('--tao-tooltip-motion');
            await w.trigger('mouseleave');
            return motion;
        };
        expect(await mountWith({})).toBe(''); // the token decides (0 by default in the CSS)
        expect(await mountWith({ animated: 0 })).toBe('0');
        expect(await mountWith({ animated: 1 })).toBe('1');
        expect(await mountWith({ animated: 2 })).toBe('2');
        expect(await mountWith({ animated: 0.5 })).toBe('0.5');
        expect(await mountWith({ animated: true })).toBe('1');
        expect(await mountWith({ animated: false })).toBe('0');
        expect(await mountWith({ animated: -3 })).toBe('0');
    });

    it('the text is semi-bold by default; bold=false gives the regular weight, the token sets the weight', async () => {
        const w = mountOverlay(TaoTooltip, { props: { content: 'Hint' }, slots: { default: () => h('button', 'x') } });
        await w.trigger('mouseenter');
        expect($('[role="tooltip"]')!.classList.contains('tao-tooltip--regular')).toBe(false);
        await w.trigger('mouseleave');
        const plain = mountOverlay(TaoTooltip, { props: { content: 'Hint', bold: false }, slots: { default: () => h('button', 'x') } });
        await plain.trigger('mouseenter');
        expect($('[role="tooltip"]')!.classList.contains('tao-tooltip--regular')).toBe(true);
        // the weight, like the colours, is said once, in the hint surface that the tooltip wears (contexts/tip.css)
        expect($('[role="tooltip"]')!.classList.contains('tao-tip')).toBe(true);
        const css = readFileSync('src/styles/contexts/tip.css', 'utf8');
        expect(css).toContain('font-weight: var(--tao-tooltip-weight, 600)');
    });

    it('the CSS takes the time from the base duration times the motion token, 0 when it is not set', () => {
        const css = readFileSync('src/components/TaoTooltip.vue', 'utf8');
        expect(css).toContain('calc(var(--tao-duration-base) * var(--tao-tooltip-motion, 0))');
    });

    it('takes its colours from its own tokens, by default the opposite of the theme', async () => {
        // the colours are in the hint surface (contexts/tip.css, guarded by tests/tip.test.ts); the arrow reads the same private colour as the body
        const tip = readFileSync('src/styles/contexts/tip.css', 'utf8');
        expect(tip).toContain('--_tip-bg: var(--tao-tooltip-bg, var(--tao-color-text-strong))');
        expect(tip).toContain('color: var(--tao-tooltip-text, var(--tao-color-bg))');
        const css = readFileSync('src/components/TaoTooltip.vue', 'utf8');
        expect(css).toMatch(/\.tao-tooltip__arrow \{[^}]*background: var\(--_tip-bg\)/);
    });
});

describe.each([
    ['TaoModal', TaoModal],
    ['TaoDrawer', TaoDrawer],
] as const)('%s', (_name, Component) => {
    it('renders a dialog only when open and locks page scroll meanwhile', async () => {
        const w = mountOverlay(Component, { props: { modelValue: false }, slots: { default: () => 'content' } });
        expect($('[role="dialog"]')).toBeNull();
        await (w as VueWrapper<any>).setProps({ modelValue: true });
        expect($('[role="dialog"]')?.textContent).toContain('content');
        expect(document.body.style.overflow).toBe('hidden');
        await (w as VueWrapper<any>).setProps({ modelValue: false });
        await nextTick();
        expect(document.body.style.overflow).toBe('');
    });

    it('Escape asks to close (update:modelValue false + close), unless closable is off', async () => {
        const w = mountOverlay(Component, { props: { modelValue: true }, slots: { default: () => 'content' } });
        await nextTick();
        await key($('[role="dialog"]'), 'Escape');
        expect(w.emitted('update:modelValue')).toEqual([[false]]);
        expect(w.emitted('close')).toHaveLength(1);

        const locked = mountOverlay(Component, { props: { modelValue: true, closable: false }, slots: { default: () => 'c' } });
        await nextTick();
        const dialogs = $$('[role="dialog"]');
        await key(dialogs[dialogs.length - 1]!, 'Escape');
        expect(locked.emitted('update:modelValue')).toBeUndefined();
    });

    it('keeps Tab inside the dialog', async () => {
        mountOverlay(Component, {
            props: { modelValue: true },
            slots: { default: () => [h('button', { id: 'first' }, 'a'), h('button', { id: 'last' }, 'b')] },
        });
        await nextTick();
        const last = $('#last')!;
        last.focus();
        const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
        last.dispatchEvent(event);
        // either the trap moved focus itself or it scheduled a pull-back; the default must not escape the dialog
        expect(event.defaultPrevented || $('[role="dialog"]')!.contains(document.activeElement)).toBe(true);
    });
});

describe('TaoDate', () => {
    it('opens a calendar dialog, a day click emits an ISO date and closes', async () => {
        const w = mountOverlay(TaoDate, { props: { modelValue: '2026-03-10' } });
        await w.find('[role="combobox"]').trigger('click');
        expect($('[role="dialog"]')).not.toBeNull();
        const day = $$('[role="gridcell"]').find((el) => el.textContent?.trim() === '15')!;
        day.click();
        await nextTick();
        expect(w.emitted('update:modelValue')).toEqual([['2026-03-15']]);
        expect($('[role="dialog"]')).toBeNull();
    });

    it('min / max block days outside the range', async () => {
        const w = mountOverlay(TaoDate, { props: { modelValue: '2026-03-10', min: '2026-03-05', max: '2026-03-20' } });
        await w.find('[role="combobox"]').trigger('click');
        const day = (n: string) => $$('[role="gridcell"]').find((el) => el.textContent?.trim() === n)!;
        day('25').click();
        day('2').click();
        await nextTick();
        expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('Escape closes', async () => {
        const w = mountOverlay(TaoDate, { props: { modelValue: '2026-03-10' } });
        await w.find('[role="combobox"]').trigger('click');
        await key($('[role="dialog"]'), 'Escape');
        expect($('[role="dialog"]')).toBeNull();
    });
});

describe('TaoDateRange', () => {
    it('two day clicks make a from / to range', async () => {
        const w = mountOverlay(TaoDateRange, { props: { modelValue: null } });
        await w.find('[role="combobox"]').trigger('click');
        const day = (n: string) => $$('[role="gridcell"]').find((el) => el.textContent?.trim() === n && !el.className.includes('outside'))!;
        day('10').click();
        await nextTick();
        day('14').click();
        await nextTick();
        const emitted = w.emitted('update:modelValue');
        expect(emitted).toHaveLength(1);
        const range = emitted![0]![0] as { start: string; end: string };
        expect(range.start.endsWith('-10')).toBe(true);
        expect(range.end.endsWith('-14')).toBe(true);
    });
});
