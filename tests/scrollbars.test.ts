import { describe, expect, it } from 'vitest';
// @ts-expect-error Vite `?raw` import: the stylesheet as text
import baseCss from '../src/styles/base.css?raw';
// @ts-expect-error Vite `?raw` import
import layersSource from '../showcase/guide/DemoLayers.vue?raw';

// 5.27.0: the scrollbars of the kit have four hooks and a class; the defaults are what they always were (5px, the accent).
// 5.27.0: у полос прокрутки набора четыре крючка и класс; значения по умолчанию прежние (5px, акцент).
// 5.51.0: 6px by default, a pixel easier to catch with the mouse. / 6px по умолчанию: на пиксель легче поймать мышью.
// 6.13.0: the thumb is neutral by default: the accent is for what matters, and a screen with an editor, a list and a table had
// three or four accent stripes. / бегунок по умолчанию нейтральный: акцент для главного, а на экране с редактором, списком и
// таблицей было три-четыре акцентные полосы.

const css = baseCss as string;
const OFF = ':not(.tao-native-scrollbars, .tao-native-scrollbars *)';

describe('scrollbars', () => {
    it('are thin (6px) by default, with a thickness that can really grow: width, not max-width', () => {
        expect(css).toMatch(new RegExp(`${OFF.replace(/[()*.]/g, '\\$&')}::-webkit-scrollbar \\{\\s*width: var\\(--tao-scrollbar-size, 6px\\);\\s*height: var\\(--tao-scrollbar-size, 6px\\);`));
        expect(css).not.toMatch(/max-width: 6px/);
    });

    it('the thumb is a quiet neutral and the track is clear by default, both through hooks', () => {
        expect(css).toContain('background: var(--tao-scrollbar-thumb, color-mix(in srgb, var(--tao-color-text-muted) 70%, transparent))');
        expect(css).not.toMatch(/scrollbar-thumb, var\(--tao-color-accent\)/);
        expect(css).toContain('background: var(--tao-scrollbar-track, transparent)');
        // the corner where both bars meet was the white square of the browser on a dark page / угол двух полос был белым квадратом
        expect(css).toMatch(/::-webkit-scrollbar-corner \{\s*background: var\(--tao-scrollbar-track, transparent\);/);
    });

    it('the class tao-native-scrollbars gives the browser scrollbars back: for its own box and everything inside', () => {
        const rules = css.match(/:not\(\.tao-native-scrollbars, \.tao-native-scrollbars \*\)::-webkit-scrollbar(-track|-thumb)? \{/g) ?? [];
        expect(rules).toHaveLength(3);
    });

    it('Firefox gets the same look through the standard properties, and only where ::-webkit-scrollbar does not exist', () => {
        const block = css.slice(css.indexOf('@supports not selector(::-webkit-scrollbar)'));
        expect(block).toContain('scrollbar-width: var(--tao-scrollbar-width, thin)');
        expect(block).toContain('scrollbar-color: var(--tao-scrollbar-thumb, color-mix(in srgb, var(--tao-color-text-muted) 70%, transparent)) var(--tao-scrollbar-track, transparent)');
        expect(block).toContain(OFF);
        // not outside the @supports: Chrome 121+ would then ignore ::-webkit-scrollbar / не вне @supports: Chrome 121+ тогда игнорировал бы ::-webkit-scrollbar
        expect(css.replace(block, '')).not.toMatch(/scrollbar-(width|color):/);
    });

    it('the showcase has the panel with the sliders in «Layers and theming»', () => {
        expect(layersSource as string).toContain('Scrollbars');
    });
});
