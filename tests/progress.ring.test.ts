import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TaoProgress from '../src/components/TaoProgress.vue';
// @ts-expect-error Vite `?raw` import: the component source as text
import source from '../src/components/TaoProgress.vue?raw';
import { flatRingPath, progressWaveAmplitude, wavyRingPath } from '../src/wavyRing';

// 6.8.0: TaoProgress shape="ring": a circle that fills from the top, clockwise; `wavy` makes the arc a wave over a flat track, as on Android.
// 6.8.0: TaoProgress shape="ring": круг, заполняется сверху по часовой; `wavy` делает дугу волной над ровным треком, как на Android.

const css = source as string;
const ringCss = css.slice(css.indexOf('---------- ring'), css.indexOf('@media (prefers-reduced-motion'));
/** The body of the first rule for `selector`. / Тело первого правила для `selector`. */
function rule(selector: string): string {
    const at = ringCss.indexOf(`${selector} {`);
    return ringCss.slice(at, ringCss.indexOf('\n}', at));
}

describe('TaoProgress shape="ring"', () => {
    it('the bar stays as it was unless asked', () => {
        const w = mount(TaoProgress, { props: { progress: 30 } });
        expect(w.find('.tao-progress__track').exists()).toBe(true);
        expect(w.find('.tao-progress__ring').exists()).toBe(false);
        expect(w.classes()).not.toContain('tao-progress--ring');
    });

    it('is still the progressbar, with the value, and the percentage in the middle', () => {
        const w = mount(TaoProgress, { props: { shape: 'ring', progress: 33.4 } });
        expect(w.attributes('role')).toBe('progressbar');
        expect(w.attributes('aria-valuenow')).toBe('33.4');
        expect(w.classes()).toContain('tao-progress--ring');
        expect(w.find('.tao-progress__track').exists()).toBe(false);
        // a ring has no room for decimals / у кольца нет места для дробей
        expect(w.find('.tao-progress__ring-percentage').text()).toBe('33%');
        expect(mount(TaoProgress, { props: { shape: 'ring', progress: 50, showPercentage: false } }).find('.tao-progress__ring-percentage').exists()).toBe(false);
    });

    it('a flat track and an arc, both 100 long; the value goes to CSS, kept inside 0..100', () => {
        const w = mount(TaoProgress, { props: { shape: 'ring', progress: 250, size: 64 } });
        const ring = w.find('.tao-progress__ring');
        expect(ring.attributes('style')).toContain('--_ring: 64px');
        expect(ring.attributes('style')).toContain('--tao-progress-value: 100');
        expect(w.find('svg').attributes('viewBox')).toBe('0 0 48 48');
        expect(w.find('svg').attributes('aria-hidden')).toBe('true');
        const track = w.find('.tao-progress__ring-track');
        const arc = w.find('.tao-progress__ring-arc');
        expect(track.attributes('d')).toBe(flatRingPath());
        expect(track.attributes('pathLength')).toBe('100');
        expect(arc.attributes('pathLength')).toBe('100');
        // a size that makes no sense is the default / бессмысленный размер — размер по умолчанию
        expect(mount(TaoProgress, { props: { shape: 'ring', size: -4 } }).find('.tao-progress__ring').attributes('style')).toContain('--_ring: 48px');
    });

    it('min / max width are of the bar: the ring does not stretch its row', () => {
        const w = mount(TaoProgress, { props: { shape: 'ring', progress: 10, minWidth: 300 } });
        expect(w.find('.tao-progress__container').attributes('style') ?? '').not.toContain('min-width');
    });

    it('wavy: the arc is a wave between 10 and 95, a plain circle near the ends; without wavy it is never a wave', async () => {
        const w = mount(TaoProgress, { props: { shape: 'ring', wavy: true, progress: 50 } });
        expect(w.find('.tao-progress__ring-arc').attributes('d')).toBe(wavyRingPath({ amplitude: progressWaveAmplitude(50) }));
        expect(w.find('.tao-progress__ring-arc').attributes('d')).not.toBe(wavyRingPath({ amplitude: 0 }));
        for (const calm of [0, 5, 10, 95, 100]) {
            await w.setProps({ progress: calm });
            expect(w.find('.tao-progress__ring-arc').attributes('d')).toBe(wavyRingPath({ amplitude: 0 }));
        }
        const plain = mount(TaoProgress, { props: { shape: 'ring', progress: 50 } });
        expect(plain.find('.tao-progress__ring-arc').attributes('d')).toBe(wavyRingPath({ amplitude: 0 }));
        // the wave runs only on a wavy, animated ring / волна бежит только у волнистого анимированного кольца
        expect(plain.find('.tao-progress__ring').classes()).not.toContain('tao-progress__ring--wavy');
        expect(w.find('.tao-progress__ring').classes()).toEqual(expect.arrayContaining(['tao-progress__ring--wavy', 'tao-progress__ring--animated']));
        expect(mount(TaoProgress, { props: { shape: 'ring', wavy: true, animated: false } }).find('.tao-progress__ring').classes()).not.toContain('tao-progress__ring--animated');
    });

    it('the arc is the value from the top; the track is the rest a gap away, the gap gone while nothing is filled', () => {
        expect(rule('.tao-progress__ring-arc')).toContain('stroke-dasharray: var(--tao-progress-value) calc(100 - var(--tao-progress-value))');
        const path = rule('.tao-progress__ring-svg path');
        expect(path).toContain('--_gap: calc(7 * clamp(0, var(--tao-progress-value), 1))');
        expect(path).toContain('--_rest: calc(100 - var(--tao-progress-value) - 2 * var(--_gap))');
        const track = rule('.tao-progress__ring-track');
        expect(track).toContain('stroke-dashoffset: calc(-1 * (var(--tao-progress-value) + var(--_gap)))');
        // no dot where there is nothing to draw / нет точки там, где рисовать нечего
        expect(track).toContain('opacity: clamp(0, calc(var(--_rest) * 2), 1)');
        expect(rule('.tao-progress__ring-arc')).toContain('opacity: clamp(0, calc(var(--tao-progress-value) * 4), 1)');
    });

    it('the wave runs as in TaoLoader: the path turns by a crest, the dash goes back by as much; the fill eases', () => {
        const arc = rule('.tao-progress__ring-arc');
        expect(arc).toContain('stroke-dashoffset: calc(var(--tao-progress-wave) * var(--_crest-len))');
        expect(arc).toContain('transform: rotate(calc(var(--tao-progress-wave) * var(--_crest-deg)))');
        expect(css).toContain('@property --tao-progress-value');
        expect(css).toContain('@property --tao-progress-wave');
        expect(rule('.tao-progress__ring--animated')).toContain('transition: --tao-progress-value');
        const w = mount(TaoProgress, { props: { shape: 'ring', wavy: true, progress: 40 } });
        expect(w.find('.tao-progress__ring').attributes('style')).toContain('--_crest-deg: 36deg');
        expect(w.find('.tao-progress__ring').attributes('style')).toContain('--_crest-len: 10');
    });

    it('reduced motion: the wave stands', () => {
        const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
        expect(reduce).toMatch(/\.tao-progress__ring--animated\.tao-progress__ring--wavy \{\s*animation: none/);
    });
});

describe('progressWaveAmplitude', () => {
    it('is calm at and below 10 and from 95, full between', () => {
        expect(progressWaveAmplitude(0)).toBe(0);
        expect(progressWaveAmplitude(10)).toBe(0);
        expect(progressWaveAmplitude(10.5)).toBeGreaterThan(0);
        expect(progressWaveAmplitude(94.9)).toBeGreaterThan(0);
        expect(progressWaveAmplitude(95)).toBe(0);
        expect(progressWaveAmplitude(100)).toBe(0);
        expect(progressWaveAmplitude(50, 2)).toBe(2);
    });

    it('makes sense of broken numbers', () => {
        expect(progressWaveAmplitude(Number.NaN)).toBe(0);
        expect(progressWaveAmplitude(50, Number.NaN)).toBe(0);
        expect(progressWaveAmplitude(50, -1)).toBe(0);
    });
});
