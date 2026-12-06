import { describe, expect, it } from 'vitest';
import {
    shouldDismissSwipe,
    swipeAllows,
    swipeAxes,
    swipeAxis,
    swipeDirectionsFor,
    swipeOffset,
    swipeOpacity,
    swipeSpan,
    swipeStartsAtEdge,
    swipeVelocity,
    TOAST_SWIPE_EDGE,
    TOAST_SWIPE_MIN_SPAN,
    TOAST_SWIPE_SLOP,
} from '../src/toastSwipe';
import type { TaoToastPosition } from '../src/toast/types';

describe('swipeDirectionsFor: towards the nearest edge', () => {
    it.each<[TaoToastPosition, string[]]>([
        ['topCenter', ['up']],
        ['bottomCenter', ['down']],
        ['topRight', ['up', 'right']],
        ['topLeft', ['up', 'left']],
        ['bottomRight', ['down', 'right']],
        ['bottomLeft', ['down', 'left']],
        ['center', ['up', 'down']],
    ])('%s goes %j', (position, expected) => {
        expect(swipeDirectionsFor(position)).toEqual(expected);
    });

    it('a centred toast never goes sideways: that is where the back gesture of a phone starts', () => {
        for (const position of ['topCenter', 'bottomCenter', 'center'] as const) {
            expect(swipeAxes(swipeDirectionsFor(position)).x).toBe(false);
        }
    });
});

describe('swipeAxis', () => {
    it('waits under the slop, then takes the axis it moved along, if the toast goes on it', () => {
        const sideways = ['left', 'right'] as const;
        const vertical = ['up', 'down'] as const;
        expect(swipeAxis(TOAST_SWIPE_SLOP - 1, 0, sideways)).toBe('pending');
        expect(swipeAxis(3, -3, vertical)).toBe('pending');
        expect(swipeAxis(12, 3, sideways)).toBe('x');
        expect(swipeAxis(-12, 3, sideways)).toBe('x');
        expect(swipeAxis(3, 12, vertical)).toBe('y');
        expect(swipeAxis(-3, -12, vertical)).toBe('y');
        // the other axis is not the toast's: it is left to the page / другая ось не тоста: она отдана странице
        expect(swipeAxis(3, 12, sideways)).toBe('none');
        expect(swipeAxis(12, 3, vertical)).toBe('none');
        // both
        expect(swipeAxis(12, 3, ['up', 'right'])).toBe('x');
        expect(swipeAxis(3, -12, ['up', 'right'])).toBe('y');
    });
});

describe('swipeAllows / swipeOffset', () => {
    it('knows the way of a sign on an axis', () => {
        expect(swipeAllows(['up'], 'y', -1)).toBe(true);
        expect(swipeAllows(['up'], 'y', 1)).toBe(false);
        expect(swipeAllows(['right'], 'x', 1)).toBe(true);
        expect(swipeAllows(['right'], 'x', -1)).toBe(false);
        expect(swipeAllows(['left', 'right'], 'x', 0)).toBe(false);
    });

    it('follows the finger the way it may go, and holds it back (a little, and no more) the other way', () => {
        expect(swipeOffset(-80, ['up'], 'y')).toBe(-80);
        const held = swipeOffset(80, ['up'], 'y');
        expect(held).toBeGreaterThan(0);
        expect(held).toBeLessThan(20);
        expect(swipeOffset(5000, ['up'], 'y')).toBeLessThan(20);
        expect(swipeOffset(-80, ['right'], 'x')).toBeLessThan(0);
        expect(swipeOffset(-80, ['right'], 'x')).toBeGreaterThan(-20);
    });
});

describe('swipeSpan', () => {
    it('is the width sideways, and twice the height (not under the minimum) up and down: a toast is short', () => {
        expect(swipeSpan('x', 400, 64)).toBe(400);
        expect(swipeSpan('y', 400, 64)).toBe(128);
        expect(swipeSpan('y', 400, 40)).toBe(TOAST_SWIPE_MIN_SPAN);
        expect(swipeSpan('y', 400, 100)).toBe(200);
        expect(swipeSpan('y', 400, 0)).toBe(TOAST_SWIPE_MIN_SPAN);
    });
});

describe('swipeStartsAtEdge', () => {
    it('is the strip at either edge of the screen', () => {
        expect(swipeStartsAtEdge(TOAST_SWIPE_EDGE - 1, 390)).toBe(true);
        expect(swipeStartsAtEdge(390 - TOAST_SWIPE_EDGE + 1, 390)).toBe(true);
        expect(swipeStartsAtEdge(TOAST_SWIPE_EDGE, 390)).toBe(false);
        expect(swipeStartsAtEdge(195, 390)).toBe(false);
    });
});

describe('swipeOpacity', () => {
    it('fades towards the edge and never to nothing', () => {
        expect(swipeOpacity(0, 400)).toBe(1);
        expect(swipeOpacity(200, 400)).toBeCloseTo(0.65);
        expect(swipeOpacity(-200, 400)).toBeCloseTo(0.65);
        expect(swipeOpacity(4000, 400)).toBeCloseTo(0.3);
        expect(swipeOpacity(50, 0)).toBe(1);
    });
});

describe('swipeVelocity', () => {
    it('is signed and taken over the last 100 ms', () => {
        expect(swipeVelocity([])).toBe(0);
        expect(swipeVelocity([{ t: 0, x: 0 }])).toBe(0);
        expect(swipeVelocity([{ t: 0, x: 0 }, { t: 50, x: 50 }])).toBe(1);
        expect(swipeVelocity([{ t: 0, x: 0 }, { t: 50, x: -50 }])).toBe(-1);
        // the slow start is out of the window / медленное начало вне окна
        expect(swipeVelocity([{ t: 0, x: 0 }, { t: 900, x: 10 }, { t: 950, x: 60 }])).toBe(1);
    });

    it('is nothing for a finger that stood still before it let go', () => {
        const fast = [{ t: 0, x: 0 }, { t: 20, x: 40 }];
        expect(swipeVelocity(fast)).toBe(2);
        expect(swipeVelocity(fast, 100, 520)).toBe(0); // released half a second later
        expect(swipeVelocity(fast, 100, 60)).toBeCloseTo(40 / 60); // released at once: still moving
    });
});

describe('shouldDismissSwipe', () => {
    it('goes when carried half of the width, either way', () => {
        expect(shouldDismissSwipe(200, 400, 0)).toBe(true);
        expect(shouldDismissSwipe(-200, 400, 0)).toBe(true);
        expect(shouldDismissSwipe(199, 400, 0)).toBe(false);
    });

    it('goes on a quick fling the way it was carried, with a path of its own (a fifth of the width)', () => {
        expect(shouldDismissSwipe(100, 400, 1)).toBe(true);
        expect(shouldDismissSwipe(-100, 400, -1)).toBe(true);
        // a flick: fast, but too short; a light touch of the mouse must not send it away / щелчок: быстро, но коротко
        expect(shouldDismissSwipe(60, 400, 2)).toBe(false);
        expect(shouldDismissSwipe(79, 400, 2)).toBe(false);
        // a path, but not quick: it is carried about, and it stays / путь есть, но не быстро: тост носят, и он остаётся
        expect(shouldDismissSwipe(150, 400, 0.6)).toBe(false);
        // a fling back towards the start does not count / рывок обратно к началу не в счёт
        expect(shouldDismissSwipe(100, 400, -1)).toBe(false);
    });

    it('does not close what was not carried, nor what has no width', () => {
        expect(shouldDismissSwipe(0, 400, 5)).toBe(false);
        expect(shouldDismissSwipe(100, 0, 5)).toBe(false);
    });

    it('takes a ratio of its own and ignores a broken one', () => {
        expect(shouldDismissSwipe(100, 400, 0, 0.25)).toBe(true);
        expect(shouldDismissSwipe(100, 400, 0, Number.NaN)).toBe(false);
        expect(shouldDismissSwipe(200, 400, 0, Number.NaN)).toBe(true);
    });
});
