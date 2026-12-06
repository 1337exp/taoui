import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, type Component } from 'vue';
import { describe, expect, it } from 'vitest';
import TaoCard from '../src/components/TaoCard.vue';
import TaoListItem from '../src/components/TaoListItem.vue';
import TaoMarquee from '../src/components/TaoMarquee.vue';
import TaoProgress from '../src/components/TaoProgress.vue';

// 6.10.1: a slot given under a condition (`<template v-if="draft" #suffix>`) comes and goes with the parent's render.
// The object of slots is not reactive, so a `computed` that asked it once kept the first answer: a tag that appeared
// later was never drawn, and one that went away left its wrapper. The check runs at render time now.
// 6.10.1: слот, данный по условию (`<template v-if="draft" #suffix>`), появляется и пропадает с рендером родителя.
// Объект слотов не реактивный, и `computed`, спросивший его один раз, держал первый ответ: метка, появившаяся позже, не
// рисовалась, а пропавшая оставляла обёртку. Теперь проверка идёт при рендере.

type Case = [name: string, component: Component, props: Record<string, unknown>, slot: string, wrapper: string];
const cases: Case[] = [
    ['TaoListItem suffix', TaoListItem, { title: 'Эльфы' }, 'suffix', '.tao-list-item__suffix'],
    ['TaoListItem prefix', TaoListItem, { title: 'Эльфы' }, 'prefix', '.tao-list-item__prefix'],
    ['TaoCard footer', TaoCard, {}, 'footer', '.tao-card__content'],
    ['TaoCard corner', TaoCard, {}, 'corner', '.tao-card__corner'],
];

function host(component: Component, props: Record<string, unknown>, slot: string) {
    const shown = ref(false);
    const Host = defineComponent(() => () => h(component, props, shown.value ? { [slot]: () => h('b', 'x') } : {}));
    return { shown, wrapper: mount(Host) };
}

describe('a slot given later is drawn, a slot taken away leaves nothing', () => {
    it.each(cases)('%s', async (_name, component, props, slot, selector) => {
        const { shown, wrapper } = host(component, props, slot);
        expect(wrapper.find(selector).exists()).toBe(false);
        shown.value = true;
        await nextTick();
        expect(wrapper.find(selector).exists()).toBe(true);
        shown.value = false;
        await nextTick();
        expect(wrapper.find(selector).exists()).toBe(false);
    });

    it('TaoProgress puts the percent in brackets when a right slot comes after the first render', async () => {
        const { shown, wrapper } = host(TaoProgress, { progress: 40, showPercentage: 'right' }, 'right');
        expect(wrapper.find('.tao-progress__side').text()).toBe('40%');
        shown.value = true;
        await nextTick();
        expect(wrapper.find('.tao-progress__side').text()).toBe('x(40%)');
    });

    it('TaoMarquee draws its text when it comes after the first render', async () => {
        const { shown, wrapper } = host(TaoMarquee, {}, 'default');
        expect(wrapper.text()).toBe('');
        shown.value = true;
        await nextTick();
        expect(wrapper.text()).toContain('x');
    });
});
