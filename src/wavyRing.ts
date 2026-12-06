/**
 * The path of a wavy ring (the `wavy` look of `TaoLoader`, the wavy ring of `TaoProgress`): a circle whose radius swings up and down
 * `waves` times round. Pure, so it is tested without a DOM. Drawn in a 48 × 48 box and scaled by the box, so one path serves every size.
 * Путь волнистого кольца (вид `wavy` у `TaoLoader`, волнистое кольцо `TaoProgress`): окружность, радиус которой качается вверх-вниз
 * `waves` раз за оборот. Чистая логика, без DOM. Рисуется в поле 48 × 48 и масштабируется им, поэтому один путь годится для любого размера.
 */

/** The side of the box the path is drawn in. / Сторона поля, в котором рисуется путь. */
export const WAVY_RING_BOX = 48;

/** How many crests the ring has unless told otherwise; the loader turns the path by one of them per cycle. / Сколько у кольца гребней, если не сказано иное; лоадер поворачивает путь на один из них за цикл. */
export const WAVY_RING_WAVES = 10;

/** The radius the wave swings about unless told otherwise; the flat track lies on it. / Радиус, около которого качается волна; на нём лежит ровный трек. */
export const WAVY_RING_RADIUS = 18;

/**
 * The flat track under the wavy arc: a plain circle of `radius` that starts at the top and goes clockwise, as the wavy path does, so
 * a share of the one is the same share of the other (the length of the wavy path, spread over the turn, strays from the angle by
 * under 0.3 of a hundredth at the default shape).
 * Ровный трек под волнистой дугой: обычная окружность радиуса `radius`, от верха по часовой, как и волнистый путь, поэтому доля одного
 * — та же доля другого (длина волнистого пути, разложенная по обороту, отходит от угла меньше чем на 0.3 сотой при обычной форме).
 */
export function flatRingPath(radius: number = WAVY_RING_RADIUS): string {
    const r = Number.isFinite(radius) && radius > 0 ? Math.min(radius, WAVY_RING_BOX / 2) : WAVY_RING_RADIUS;
    const c = WAVY_RING_BOX / 2;
    // two half circles: one arc cannot end where it starts / две половины: одна дуга не может кончиться там, где началась
    return `M${round(c)} ${round(c - r)}A${round(r)} ${round(r)} 0 1 1 ${round(c)} ${round(c + r)}A${round(r)} ${round(r)} 0 1 1 ${round(c)} ${round(c - r)}Z`;
}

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
export function wavyRingPath({ waves = WAVY_RING_WAVES, radius = WAVY_RING_RADIUS, amplitude = 1.5, steps = 12 }: WavyRingShape = {}): string {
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

/**
 * How high the wave of a progress ring is at `progress` (0..100): none near the start and near the end, the full `amplitude` between,
 * as on Android. A share that barely began is a dot, not a wave; a ring about to close comes to rest as a plain circle.
 * Высота волны кольца прогресса при `progress` (0..100): у начала и у конца её нет, между ними — вся `amplitude`, как на Android. Едва
 * начатая доля — точка, а не волна; кольцо, которое вот-вот замкнётся, успокаивается в обычную окружность.
 */
export function progressWaveAmplitude(progress: number, amplitude: number = WAVY_PROGRESS_AMPLITUDE): number {
    if (!Number.isFinite(progress) || progress <= WAVY_PROGRESS_CALM_BELOW || progress >= WAVY_PROGRESS_CALM_FROM) {
        return 0;
    }
    return Number.isFinite(amplitude) && amplitude > 0 ? amplitude : 0;
}

/** The wave of a progress ring (a little higher than the loader's: its line is thicker). / Волна кольца прогресса (чуть выше, чем у лоадера: линия толще). */
export const WAVY_PROGRESS_AMPLITUDE = 1.6;
/** At or below this share the ring has no wave yet. / На этой доле и ниже волны ещё нет. */
export const WAVY_PROGRESS_CALM_BELOW = 10;
/** From this share on the wave has gone. / С этой доли волны уже нет. */
export const WAVY_PROGRESS_CALM_FROM = 95;

function round(value: number): string {
    return String(Math.round(value * 100) / 100);
}
