import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TaoButton from '../src/components/TaoButton.vue';
import TaoLoader from '../src/components/TaoLoader.vue';
// @ts-expect-error Vite `?raw` import: the component source as text
import source from '../src/components/TaoLoader.vue?raw';
// @ts-expect-error Vite `?raw` import: the button source as text
import buttonSource from '../src/components/TaoButton.vue?raw';

// 5.23.0: TaoLoader has three looks, a voice for a screen reader, a colour role and a calm way for reduced motion.
// 5.23.0: у TaoLoader три вида, голос для скринридера, роль цвета и спокойный вид при «уменьшить движение».

describe('TaoLoader', () => {
    it('as it was: four dots, 80px, the accent; nothing asked changes', () => {
        const w = mount(TaoLoader);
        expect(w.classes()).toContain('tao-loader--dots');
        expect(w.findAll('.tao-loader__ellipsis > div')).toHaveLength(4);
        expect(w.attributes('style')).toContain('--_s: 80px');
        expect(w.classes()).toContain('tao-tone-accent');
        expect(mount(TaoLoader, { props: { size: 40, inline: true } }).classes()).toContain('tao-loader--inline');
    });

    it('three looks, and the others default to 40px', () => {
        const ring = mount(TaoLoader, { props: { variant: 'ring' } });
        expect(ring.find('.tao-loader__ring').exists()).toBe(true);
        expect(ring.find('.tao-loader__ellipsis').exists()).toBe(false);
        expect(ring.attributes('style')).toContain('--_s: 40px');
        expect(mount(TaoLoader, { props: { variant: 'pulse' } }).find('.tao-loader__pulse').exists()).toBe(true);
    });

    it('the size: a number, a px string, a name; nonsense falls back to the default', () => {
        const side = (size: unknown, variant = 'ring') => mount(TaoLoader, { props: { variant, size } as never }).attributes('style');
        expect(side(24)).toContain('--_s: 24px');
        expect(side('32px')).toContain('--_s: 32px');
        expect(side('small')).toContain('--_s: 24px');
        expect(side('medium')).toContain('--_s: 40px');
        expect(side('large')).toContain('--_s: 64px');
        expect(side('wide')).toContain('--_s: 40px');
        expect(side(-3, 'dots')).toContain('--_s: 80px');
    });

    it('a tone is a colour role; a colour of your own wins', () => {
        expect(mount(TaoLoader, { props: { tone: 'danger' } }).classes()).toContain('tao-tone-danger');
        const own = mount(TaoLoader, { props: { tone: 'danger', color: 'rebeccapurple' } });
        expect(own.attributes('style')).toContain('--_color: rebeccapurple');
        expect(source).toContain('--_c: var(--_color, var(--tao-tone))');
    });

    it('a screen reader hears it: a status with a text, in the language of the locale, or your own', () => {
        const w = mount(TaoLoader);
        expect(w.attributes('role')).toBe('status');
        expect(w.find('.tao-sr-only').text()).toBe('Loading');
        expect(mount(TaoLoader, { props: { label: 'Saving' } }).find('.tao-sr-only').text()).toBe('Saving');
        expect(w.find('.tao-loader__ellipsis').attributes('aria-hidden')).toBe('true');
    });

    it('decorative is a picture only: hidden, no role, no text', () => {
        const w = mount(TaoLoader, { props: { decorative: true } });
        expect(w.attributes('aria-hidden')).toBe('true');
        expect(w.attributes('role')).toBeUndefined();
        expect(w.find('.tao-sr-only').exists()).toBe(false);
    });

    it('diamonds: on two axes, a hollow one and two filled ones each, the hollow on top; hidden from the reader like the others', () => {
        const wrapper = mount(TaoLoader, { props: { variant: 'diamonds' } });
        expect(wrapper.find('.tao-loader__swap').attributes('aria-hidden')).toBe('true');
        // two axes: the same three diamonds twice, the second turned a quarter
        const axes = wrapper.findAll('.tao-loader__axis');
        expect(axes).toHaveLength(2);
        expect(axes[1]!.classes()).toContain('tao-loader__axis--cross');
        for (const axis of axes) {
            expect([...axis.findAll('i')].map((i) => i.classes()[0])).toEqual(['tao-loader__swap-left', 'tao-loader__swap-right', 'tao-loader__swap-hollow']);
        }
        expect(wrapper.attributes('style')).toContain('--_s: 40px');
        expect(wrapper.text()).toContain('Loading');
    });

    it('wavy: a flat track and a wavy arc, as on Android, hidden from the reader like the others', () => {
        const wrapper = mount(TaoLoader, { props: { variant: 'wavy', size: 64 } });
        const svg = wrapper.find('svg.tao-loader__wavy');
        expect(svg.attributes('aria-hidden')).toBe('true');
        expect(svg.attributes('viewBox')).toBe('0 0 48 48');
        const track = wrapper.find('.tao-loader__wavy-track');
        const arc = wrapper.find('.tao-loader__wavy-arc');
        // 6.7.1: the track is a plain circle (two half arcs), only the arc is wavy / 6.7.1: трек — обычная окружность, волнистая только дуга
        expect(track.attributes('d')).toMatch(/^M[\d.]+ [\d.]+A18 18 0 1 1 [\d.]+ [\d.]+A18 18 0 1 1 [\d.]+ [\d.]+Z$/);
        expect(arc.attributes('d')).not.toBe(track.attributes('d'));
        expect(arc.attributes('d')?.length).toBeGreaterThan(100);
        // a dash is a share of the ring only when the path is 100 long; both, so a place on the one is the same place on the other / штрих — доля кольца, только если путь равен 100; у обоих
        expect(arc.attributes('pathLength')).toBe('100');
        expect(track.attributes('pathLength')).toBe('100');
        expect(wrapper.attributes('style')).toContain('--_s: 64px');
        expect(wrapper.text()).toContain('Loading');
    });

    it('wavy: the arc goes round over the track, a gap away, and the wave runs along it', () => {
        const css = source as string;
        const wavy = css.slice(css.indexOf('.tao-loader__wavy {'), css.indexOf('/* ---------- pulse'));
        // the whole picture turns, so neither end of the arc stands / вся картинка поворачивается, чтобы ни один конец дуги не стоял
        expect(wavy).toMatch(/animation:\s*tao-loader-spin/);
        // the wave: the path turns by a crest per cycle, the dash goes back by as much; the track is not turned / волна: путь поворачивается на гребень за цикл, штрих идёт назад на столько же; трек не поворачивается
        const arcRule = wavy.slice(wavy.indexOf('.tao-loader__wavy-arc {'));
        expect(arcRule).toMatch(/transform: rotate\(calc\(var\(--tao-loader-wave\) \* var\(--_crest-deg\)\)\)/);
        expect(arcRule).toMatch(/stroke-dashoffset: calc\(var\(--tao-loader-wave\) \* var\(--_crest-len\) - var\(--_at\)\)/);
        const trackRule = wavy.slice(wavy.indexOf('.tao-loader__wavy-track {'), wavy.indexOf('.tao-loader__wavy-arc {'));
        expect(trackRule).not.toContain('transform');
        // the track is the rest of the circle, a gap of 6 from both ends of the arc / трек — остаток круга, в зазоре 6 от обоих концов дуги
        expect(trackRule).toContain('--_rest: max(0.01, calc(100 - var(--_len) - 12))');
        expect(trackRule).toContain('stroke-dashoffset: calc(-1 * (var(--_at) + var(--_len) + 6))');
        for (const name of ['wave', 'head', 'tail', 'lap']) {
            expect(css).toContain(`@property --tao-loader-${name}`);
            expect(css).toContain(`@keyframes tao-loader-wavy-${name === 'wave' ? 'run' : name}`);
        }
    });

    it('wavy: the loop closes: the arc goes on where the last cycle left it, and the laps come round to a whole number of turns', () => {
        const css = source as string;
        // a keyframes block runs to the first `}` that closes it (two in a row, whatever the line ends) / блок keyframes — до первых двух `}` подряд
        const block = (name: string) => /@keyframes [\w-]+ \{[\s\S]*?\}\s*\}/.exec(css.slice(css.indexOf(`@keyframes ${name}`)))![0];
        const numbers = (text: string, prop: string) => [...text.matchAll(new RegExp(`${prop}: ([\\d.]+)`, 'g'))].map((m) => Number(m[1]));
        const [headFrom, headTo] = numbers(block('tao-loader-wavy-head'), '--tao-loader-head');
        const [tailFrom, tailTo] = numbers(block('tao-loader-wavy-tail'), '--tao-loader-tail');
        // the arc grows from a tenth to three quarters and back: never gone, never closed / дуга растёт с десятой до трёх четвертей и обратно
        expect(headFrom! - tailFrom!).toBe(10);
        expect(headTo! - tailFrom!).toBe(75);
        expect(headTo! - tailTo!).toBe(10);
        // head and tail go on by the same step, and the lap carries the arc on by it / голова и хвост уходят на один шаг, и круг переносит дугу на него
        const step = tailTo! - tailFrom!;
        expect(headTo! - headFrom!).toBe(step);
        expect(css).toContain(`--_at: calc(var(--tao-loader-lap) * ${step} + var(--tao-loader-tail))`);
        // the laps: one step per cycle, and all of them a whole number of turns / круги: шаг за цикл, и все вместе — целое число оборотов
        const anim = css.slice(css.indexOf('.tao-loader__wavy {'));
        const cycle = Number(/tao-loader-wavy-head ([\d.]+)s/.exec(anim)![1]);
        expect(Number(/tao-loader-wavy-tail ([\d.]+)s/.exec(anim)![1])).toBe(cycle);
        const lap = /tao-loader-wavy-lap ([\d.]+)s steps\((\d+), end\)/.exec(anim)!;
        const laps = Number(lap[2]);
        expect(Number(lap[1])).toBeCloseTo(cycle * laps, 5);
        expect(numbers(block('tao-loader-wavy-lap'), '--tao-loader-lap')).toEqual([laps]);
        expect((laps * step) % 100).toBe(0);
        const wrapper = mount(TaoLoader, { props: { variant: 'wavy' } });
        // a crest in degrees and as a share of the ring: the two must be of the same crest / гребень в градусах и долей кольца: оба про один гребень
        expect(wrapper.find('svg').attributes('style')).toContain('--_crest-deg: 36deg');
        expect(wrapper.find('svg').attributes('style')).toContain('--_crest-len: 10');
    });

    it('reduced motion: nothing travels or turns, every look breathes instead', () => {
        const reduce = (source as string).slice((source as string).indexOf('@media (prefers-reduced-motion: reduce)'));
        expect(reduce).toMatch(/\.tao-loader__ring \{\s*animation: tao-loader-breathe/);
        expect(reduce).toMatch(/\.tao-loader__ellipsis div \{\s*animation: tao-loader-breathe[^}]*transform: none/);
        expect(reduce).toMatch(/\.tao-loader__pulse::after \{\s*display: none/);
        expect(reduce).toMatch(/\.tao-loader__swap i \{\s*animation: tao-loader-breathe/);
        expect(reduce).toMatch(/\.tao-loader__wavy \{\s*animation: none/);
        expect(reduce).not.toContain('tao-loader-spin');
        expect(reduce).toMatch(/\.tao-loader__wavy-arc \{[^}]*animation: tao-loader-breathe/);
        expect(source).toContain('@keyframes tao-loader-breathe');
    });

    it('the sizes come from one number, in CSS: no JS geometry left', () => {
        expect(source).not.toContain('v-bind(');
        expect(source).toContain('--_dot: calc(var(--_s) * 0.1625)');
    });
});

describe('TaoButton loading wears the ring', () => {
    it('a decorative ring in the text colour, and the button says it is busy itself', () => {
        const w = mount(TaoButton, { props: { loading: true }, slots: { default: 'Save' } });
        const ring = w.findComponent(TaoLoader);
        expect(ring.exists()).toBe(true);
        expect(ring.props('variant')).toBe('ring');
        expect(ring.props('color')).toBe('currentColor');
        expect(ring.props('decorative')).toBe(true);
        expect(w.attributes('aria-busy')).toBe('true');
        expect(w.attributes('disabled')).toBeDefined();
        expect(buttonSource).not.toContain('tao-spin');
    });

    it('not loading: no ring, no aria-busy', () => {
        const w = mount(TaoButton, { slots: { default: 'Save' } });
        expect(w.findComponent(TaoLoader).exists()).toBe(false);
        expect(w.attributes('aria-busy')).toBeUndefined();
    });
});
