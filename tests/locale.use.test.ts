import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import * as lib from '../src/index';
import { localeEn, localeRu, provideTaoLocale, setTaoLocale, useTaoLocale } from '../src/locale';

// 6.12.0: a component outside the kit (an app's own, a package on top of TaoUI such as TaoEditor) follows the language
// of the kit by `useTaoLocale`, the same way the kit's own components do: a provided language first, else the global one.
// 6.12.0: компонент вне набора (своё приложения, пакет поверх TaoUI вроде TaoEditor) идёт за языком набора через
// `useTaoLocale`, как и компоненты самого набора: сначала выданный язык, иначе общий.

afterEach(() => setTaoLocale(localeEn));

/** A component of somebody else's: it has its own texts and picks them by the language of the kit. */
const Own = defineComponent({
    setup() {
        const locale = useTaoLocale();
        return () => h('span', { class: 'own' }, locale.value.code.startsWith('ru') ? 'Сохранить' : 'Save');
    },
});

const Ru = defineComponent({
    setup(_, { slots }) {
        provideTaoLocale(localeRu);
        return () => h('div', slots.default?.());
    },
});

describe('useTaoLocale', () => {
    it('is exported from the root entry, for code outside the kit', () => {
        expect(lib.useTaoLocale).toBe(useTaoLocale);
    });

    it('gives the global language, and follows setTaoLocale at once', async () => {
        const w = mount(Own);
        expect(w.text()).toBe('Save');
        setTaoLocale(localeRu);
        await nextTick();
        expect(w.text()).toBe('Сохранить');
    });

    it('gives the language provided above (provideTaoLocale, and so createKitPrefs on the server), not the global one', () => {
        const w = mount({ render: () => h('div', [h(Own), h(Ru, null, { default: () => h(Own) })]) });
        expect(w.findAll('.own').map((el) => el.text())).toEqual(['Save', 'Сохранить']);
    });
});
