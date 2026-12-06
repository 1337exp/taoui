import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// 6.12.1: a TaoToolbar with `overflow` in a flex column (TaoEditor filling a column of the Storyteller app) grew to half its height:
// `flex: 1 1 auto` grows along the main axis, and in a column that is the height. Its width is `width: 100%`, so in a row growing
// changed nothing (checked in the browser: the same widths with and without it).
// 6.12.1: TaoToolbar с `overflow` в flex-колонке (TaoEditor во всю колонку в Storyteller) вырастал на половину её высоты:
// `flex: 1 1 auto` растёт по главной оси, а в колонке это высота. Ширину даёт `width: 100%`, так что в ряду рост ничего не менял
// (проверено в браузере: ширины одинаковые с ним и без него).
const css = readFileSync(join(__dirname, '../src/components/TaoToolbar.vue'), 'utf8').replace(/\r\n/g, '\n');
const rule = css.match(/\.tao-toolbar--horizontal\.tao-toolbar--overflow \{[^}]*\}/)?.[0] ?? '';

describe('TaoToolbar with overflow does not grow in a flex column', () => {
    it('fills the width without growing along the main axis', () => {
        expect(rule).not.toBe('');
        expect(rule).toMatch(/\n\s*flex: 0 1 auto;/);
        expect(rule).not.toMatch(/\n\s*flex: 1/);
        expect(rule).toMatch(/\n\s*width: 100%;/);
        expect(rule).toMatch(/\n\s*min-width: 0;/);
    });
});
