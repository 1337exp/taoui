import { describe, expect, it } from 'vitest';
import { shouldDismissSwipe, swipeIntent, swipeOpacity, swipeVelocity, TOAST_SWIPE_SLOP } from '../src/toastSwipe';

describe('swipeIntent', () => {
    it('waits under the slop, then tells a swipe (sideways) from a scroll (up and down)', () => {
        expect(swipeIntent(TOAST_SWIPE_SLOP - 1, 0)).toBe('pending');
        expect(swipeIntent(3, -3)).toBe('pending');
        expect(swipeIntent(12, 3)).toBe('swipe');
        expect(swipeIntent(-12, 3)).toBe('swipe');
        expect(swipeIntent(3, 12)).toBe('scroll');
        expect(swipeIntent(-3, -12)).toBe('scroll');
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
    it('goes when carried 40% of the width, either way', () => {
        expect(shouldDismissSwipe(160, 400, 0)).toBe(true);
        expect(shouldDismissSwipe(-160, 400, 0)).toBe(true);
        expect(shouldDismissSwipe(159, 400, 0)).toBe(false);
    });

    it('goes on a fling the way it was carried, with a path of its own', () => {
        expect(shouldDismissSwipe(60, 400, 0.8)).toBe(true);
        expect(shouldDismissSwipe(-60, 400, -0.8)).toBe(true);
        // a flick: fast, but too short / щелчок: быстро, но коротко
        expect(shouldDismissSwipe(10, 400, 2)).toBe(false);
        // a fling back towards the start does not count / рывок обратно к началу не в счёт
        expect(shouldDismissSwipe(60, 400, -0.8)).toBe(false);
        // slow and short: it comes back / медленно и коротко: возвращается
        expect(shouldDismissSwipe(60, 400, 0.1)).toBe(false);
    });

    it('does not close what was not carried, nor what has no width', () => {
        expect(shouldDismissSwipe(0, 400, 5)).toBe(false);
        expect(shouldDismissSwipe(100, 0, 5)).toBe(false);
    });

    it('takes a ratio of its own and ignores a broken one', () => {
        expect(shouldDismissSwipe(100, 400, 0, 0.25)).toBe(true);
        expect(shouldDismissSwipe(100, 400, 0, Number.NaN)).toBe(false);
        expect(shouldDismissSwipe(160, 400, 0, Number.NaN)).toBe(true);
    });
});
