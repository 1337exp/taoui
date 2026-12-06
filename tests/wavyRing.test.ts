import { describe, expect, it } from 'vitest';
import { WAVY_RING_BOX, wavyRingPath } from '../src/wavyRing';

/** The points of a path made of `M` and `L`. / Точки пути из `M` и `L`. */
function points(path: string): { x: number; y: number }[] {
    return [...path.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

describe('wavyRingPath', () => {
    it('is a closed path of waves × steps points, starting at the top', () => {
        const path = wavyRingPath({ waves: 8, steps: 14 });
        expect(path.startsWith('M')).toBe(true);
        expect(path.endsWith('Z')).toBe(true);
        const list = points(path);
        expect(list).toHaveLength(8 * 14);
        // the start: the top of the ring, the middle of a rising wave (the radius is the plain one) / старт: верх кольца, радиус обычный
        expect(list[0]!.x).toBeCloseTo(WAVY_RING_BOX / 2, 1);
        expect(list[0]!.y).toBeCloseTo(WAVY_RING_BOX / 2 - 18, 1);
    });

    it('swings about the radius by the amplitude, and stays in the box', () => {
        const list = points(wavyRingPath({ radius: 18, amplitude: 2.2 }));
        const centre = WAVY_RING_BOX / 2;
        const radii = list.map((p) => Math.hypot(p.x - centre, p.y - centre));
        expect(Math.max(...radii)).toBeGreaterThan(18 + 2.1);
        expect(Math.max(...radii)).toBeLessThanOrEqual(18 + 2.2 + 0.01);
        expect(Math.min(...radii)).toBeLessThan(18 - 2.1);
        for (const p of list) {
            expect(p.x).toBeGreaterThan(0);
            expect(p.x).toBeLessThan(WAVY_RING_BOX);
            expect(p.y).toBeGreaterThan(0);
            expect(p.y).toBeLessThan(WAVY_RING_BOX);
        }
    });

    it('has no wave at amplitude 0: a plain circle', () => {
        const centre = WAVY_RING_BOX / 2;
        for (const p of points(wavyRingPath({ radius: 10, amplitude: 0 }))) {
            expect(Math.hypot(p.x - centre, p.y - centre)).toBeCloseTo(10, 1);
        }
    });

    it('makes sense of a broken shape', () => {
        expect(points(wavyRingPath({ waves: Number.NaN, steps: Number.NaN }))).toHaveLength(10 * 12);
        expect(points(wavyRingPath({ waves: 0, steps: 1 }))).toHaveLength(1 * 4);
        expect(wavyRingPath()).not.toContain('NaN');
    });
});
