/**
 * The path of a wavy ring (the `wavy` look of `TaoLoader`): a circle whose radius swings up and down `waves` times round. Pure, so it is
 * tested without a DOM. Drawn in a 48 × 48 box and scaled by the box, so one path serves every size.
 * Путь волнистого кольца (вид `wavy` у `TaoLoader`): окружность, радиус которой качается вверх-вниз `waves` раз за оборот. Чистая
 * логика, без DOM. Рисуется в поле 48 × 48 и масштабируется им, поэтому один путь годится для любого размера.
 */

/** The side of the box the path is drawn in. / Сторона поля, в котором рисуется путь. */
export const WAVY_RING_BOX = 48;

/** How many crests the ring has unless told otherwise; the loader turns the path by one of them per cycle. / Сколько у кольца гребней, если не сказано иное; лоадер поворачивает путь на один из них за цикл. */
export const WAVY_RING_WAVES = 10;

export interface WavyRingShape {
    /** How many crests there are round the ring. / Сколько гребней по кругу. */
    waves?: number;
    /** The radius the wave swings about, in box units. / Радиус, около которого качается волна. */
    radius?: number;
    /** How far a crest rises above it (and a trough falls below), in box units. / На сколько гребень выше него (а впадина ниже). */
    amplitude?: number;
    /** Points per crest: more is smoother and longer. / Точек на гребень: больше — глаже и длиннее. */
    steps?: number;
}

/**
 * A closed path (`M … L … Z`) that starts at the top of the ring, at the middle of a rising wave, and goes clockwise. The start is
 * where the arc of the loader starts too, so the crest and the arc line up.
 * Замкнутый путь (`M … L … Z`): начинается сверху кольца, на середине поднимающейся волны, и идёт по часовой стрелке. Оттуда же
 * начинается дуга лоадера, поэтому гребень и дуга совпадают.
 */
export function wavyRingPath({ waves = WAVY_RING_WAVES, radius = 18, amplitude = 1.5, steps = 12 }: WavyRingShape = {}): string {
    const crests = Math.max(1, Math.round(Number.isFinite(waves) ? waves : WAVY_RING_WAVES));
    const perCrest = Math.max(4, Math.round(Number.isFinite(steps) ? steps : 12));
    const count = crests * perCrest;
    const centre = WAVY_RING_BOX / 2;
    const points: string[] = [];
    for (let i = 0; i < count; i++) {
        const turn = i / count;
        const angle = turn * Math.PI * 2;
        const r = radius + amplitude * Math.sin(turn * crests * Math.PI * 2);
        // 0 is the top, the angle grows clockwise / 0 — верх, угол растёт по часовой
        const x = centre + r * Math.sin(angle);
        const y = centre - r * Math.cos(angle);
        points.push(`${i === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`);
    }
    return `${points.join('')}Z`;
}

function round(value: number): string {
    return String(Math.round(value * 100) / 100);
}
