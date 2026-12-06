import { describe, expect, it } from 'vitest';
import { addTags, matchSuggestions, splitTags, tagKey } from '../src/tagInput';

// 6.10.0: the pure part of TaoTagInput. / Чистая часть TaoTagInput.

describe('splitTags', () => {
    it('parts by commas and line breaks, trims, drops the empty ones', () => {
        expect(splitTags(' a, b ,,\n c\r\nd ,')).toEqual(['a', 'b', 'c', 'd']);
        expect(splitTags('  ')).toEqual([]);
    });
});

describe('tagKey', () => {
    it('ignores the case and the spaces at the ends', () => {
        expect(tagKey('  Эльфы ')).toBe(tagKey('эльфы'));
    });
});

describe('addTags', () => {
    it('adds the new ones, leaves out the repeats (case ignored)', () => {
        const r = addTags(['Elves'], ['elves', 'Dwarves', 'dwarves', ' ', 'Orcs']);
        expect(r.tags).toEqual(['Elves', 'Dwarves', 'Orcs']);
        expect(r.added).toEqual(['Dwarves', 'Orcs']);
        expect(r.repeated).toEqual(['elves', 'dwarves']);
        expect(r.rest).toEqual([]);
    });

    it('keeps no more than max; the rest is given back', () => {
        const r = addTags(['a'], ['b', 'c', 'd'], 2);
        expect(r.tags).toEqual(['a', 'b']);
        expect(r.rest).toEqual(['c', 'd']);
    });

    it('gives the same array back when nothing was added', () => {
        const tags = ['a'];
        expect(addTags(tags, ['A']).tags).toBe(tags);
    });

    it('takes the spelling of a suggestion', () => {
        expect(addTags([], ['high elves'], undefined, ['High Elves']).tags).toEqual(['High Elves']);
    });
});

describe('matchSuggestions', () => {
    it('the ones that hold the text, without those in the list and without repeats', () => {
        const list = ['Elves', 'High Elves', 'Dwarves', 'elves'];
        expect(matchSuggestions(list, ['Dwarves'], 'elv')).toEqual(['Elves', 'High Elves']);
        expect(matchSuggestions(list, ['elves'], '')).toEqual(['High Elves', 'Dwarves']);
    });
});
