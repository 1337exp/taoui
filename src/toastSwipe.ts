/**
 * The swipe of a toast (`toast({ swipeToClose })`): when a touch becomes a swipe, how far the toast follows the finger and when it
 * lets go. Pure, so it is tested without a DOM. The idea is the one of iziToast's `drag`, in the kit's way (pointer events, a fling,
 * a threshold that is a share of the width).
 * Смахивание тоста (`toast({ swipeToClose })`): когда касание становится смахиванием, как далеко тост идёт за пальцем и когда он
 * уходит. Чистая логика, без DOM. Замысел тот же, что у `drag` в iziToast, на манер набора (pointer events, рывок, порог как доля
 * ширины).
 */

import type { TaoToastPosition, TaoToastSwipeDirection } from './toast/types';

/** A pointer position (along the axis of the swipe) at a time. / Положение указателя (вдоль оси смахивания) в момент времени. */
export interface SwipeSample {
    /** ms */
    t: number;
    /** px, screen */
    x: number;
}

/** How far a finger must go before it is a swipe or a scroll, px. / Сколько пальцу нужно пройти, чтобы это стало смахиванием или прокруткой, px. */
export const TOAST_SWIPE_SLOP = 8;
/** The toast goes when carried this share of its width: a touch that only grazes it does not close it. / Тост уходит, если унесён на эту долю ширины. */
export const TOAST_SWIPE_RATIO = 0.5;
/**
 * …or a fling faster than this (px per ms) that went at least `TOAST_SWIPE_FLING_MIN_RATIO` of the width. Both are strict on purpose: a toast
 * is carried about and let go (the way iziToast's is), and a light touch or a flick of the mouse must not send it away.
 * …или рывок быстрее этого (px за мс), прошедший не меньше `TOAST_SWIPE_FLING_MIN_RATIO` ширины. Оба порога строгие намеренно: тост
 * носят туда-сюда и отпускают (как в iziToast), и лёгкое касание или взмах мыши не должны его уносить.
 */
export const TOAST_SWIPE_FLING_SPEED = 0.8;
export const TOAST_SWIPE_FLING_MIN_RATIO = 0.2;

/** A toast is short: up and down its way is counted from twice its height, but never under this, px. / Тост низкий: вверх-вниз путь считается от двух его высот, но не меньше этого, px. */
export const TOAST_SWIPE_MIN_SPAN = 120;
/**
 * A touch that starts this close to the left or the right edge of the screen is the «back» gesture of the phone, not a swipe of the
 * toast, px.
 * Касание, начатое так близко к левому или правому краю экрана, это жест «назад» телефона, а не смахивание тоста, px.
 */
export const TOAST_SWIPE_EDGE = 24;

export type SwipeAxis = 'x' | 'y';

/**
 * Where a toast may be swiped by default: towards its nearest edge. At the top it goes up, at the bottom down, in a corner also sideways
 * towards that side. A centred toast goes up or down only: a sideways swipe on a narrow screen starts next to the edge, where the
 * phone's «back» gesture is. A toast in the middle of the screen (`center`) has no nearest edge: both ways.
 * Куда тост смахивают по умолчанию: к ближайшему краю. Верхний уходит вверх, нижний вниз, угловой ещё и вбок, в свою сторону.
 * Тост по центру уходит только вверх или вниз: боковой жест на узком экране начинается у края, где живёт жест «назад» телефона.
 * У тоста посреди экрана (`center`) ближайшего края нет: оба пути.
 */
export function swipeDirectionsFor(position: TaoToastPosition): TaoToastSwipeDirection[] {
    switch (position) {
        case 'topRight':
            return ['up', 'right'];
        case 'topLeft':
            return ['up', 'left'];
        case 'topCenter':
            return ['up'];
        case 'bottomRight':
            return ['down', 'right'];
        case 'bottomLeft':
            return ['down', 'left'];
        case 'bottomCenter':
            return ['down'];
        default:
            return ['up', 'down'];
    }
}

/** Which axes the directions lie on. / На каких осях лежат направления. */
export function swipeAxes(directions: readonly TaoToastSwipeDirection[]): { x: boolean; y: boolean } {
    return {
        x: directions.includes('left') || directions.includes('right'),
        y: directions.includes('up') || directions.includes('down'),
    };
}

/** Is a move of this sign (−1 left or up, 1 right or down) along the axis one of the directions? / Входит ли ход этого знака вдоль оси в направления? */
export function swipeAllows(directions: readonly TaoToastSwipeDirection[], axis: SwipeAxis, sign: number): boolean {
    if (sign === 0) {
        return false;
    }
    const way: TaoToastSwipeDirection = axis === 'x' ? (sign < 0 ? 'left' : 'right') : sign < 0 ? 'up' : 'down';
    return directions.includes(way);
}

/**
 * What a touch that moved `dx`, `dy` px from where it began is: nothing yet (under the slop), a swipe along an axis the toast may go on
 * (`'x'`, `'y'`), or nothing of the toast's (`'none'`: it goes the other way, the page scrolls, the toast is left alone).
 * Чем стало касание, сдвинувшееся на `dx`, `dy` px от начала: пока ничем (меньше порога), смахиванием вдоль оси, по которой тост
 * может уходить (`'x'`, `'y'`), или не делом тоста (`'none'`: идёт в другую сторону, страница прокручивается, тост не трогаем).
 */
export function swipeAxis(dx: number, dy: number, directions: readonly TaoToastSwipeDirection[]): 'pending' | 'none' | SwipeAxis {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (Math.max(ax, ay) < TOAST_SWIPE_SLOP) {
        return 'pending';
    }
    const axis: SwipeAxis = ax >= ay ? 'x' : 'y';
    return swipeAxes(directions)[axis] ? axis : 'none';
}

/** How far a swipe along the axis has to go, as a base for the shares: the width, or up and down twice the height (not under the minimum). / От чего считать доли пути. */
export function swipeSpan(axis: SwipeAxis, width: number, height: number): number {
    return axis === 'x' ? width : Math.max(height * 2, TOAST_SWIPE_MIN_SPAN);
}

/**
 * Where the toast stands for a move `d` along the axis: as far as the finger when the toast may go that way, and held back (it gives a
 * little, up to about 20 px, and no more) when it may not, so it feels pulled on a rubber, not stuck.
 * Где стоит тост при ходе `d` вдоль оси: за пальцем, если туда можно, и придержан (чуть поддаётся, до 20 px), если нельзя.
 */
export function swipeOffset(d: number, directions: readonly TaoToastSwipeDirection[], axis: SwipeAxis): number {
    if (swipeAllows(directions, axis, Math.sign(d))) {
        return d;
    }
    return d / (1.5 + Math.abs(d) / 20);
}

/** Does a touch at this x start in the strip at the edge of the screen? / Начато ли касание в полосе у края экрана? */
export function swipeStartsAtEdge(x: number, viewportWidth: number): boolean {
    return x < TOAST_SWIPE_EDGE || x > viewportWidth - TOAST_SWIPE_EDGE;
}

/** How opaque the toast is when carried `dx` px: it fades towards the edge, but never to nothing before it is let go. / Насколько тост прозрачен на `dx` px. */
export function swipeOpacity(dx: number, width: number): number {
    if (!(width > 0)) {
        return 1;
    }
    return 1 - 0.7 * Math.min(1, Math.abs(dx) / width);
}

/**
 * Speed sideways (px per ms, signed) over the last `windowMs` up to `now` (the moment of release; by default the last sample). A finger
 * that was held still before it let go has no speed: no `pointermove` comes while it stands, so the last samples alone would still say
 * «fast».
 * Скорость вбок (px за мс, со знаком) за последние `windowMs` до `now` (момента отпускания; по умолчанию последнего замера). У пальца,
 * постоявшего перед отпусканием, скорости нет: пока он стоит, `pointermove` не приходит, и одни последние замеры всё ещё говорили бы
 * «быстро».
 */
export function swipeVelocity(samples: readonly SwipeSample[], windowMs = 100, now?: number): number {
    const tail = samples[samples.length - 1];
    if (!tail) {
        return 0;
    }
    const last = now !== undefined && now > tail.t ? { t: now, x: tail.x } : tail;
    const first = samples.find((sample) => last.t - sample.t <= windowMs) ?? last;
    const dt = last.t - first.t;
    return dt > 0 ? (last.x - first.x) / dt : 0;
}

/**
 * Does the toast go on release: carried `ratio` of its width (half by default), or flung the way it was carried (a fling that went back
 * towards the start does not count). A fling needs a path of its own (a fifth of the width), so a flick does not close it.
 * Уходит ли тост при отпускании: унесён на `ratio` ширины (по умолчанию половина) или брошен в ту же сторону, куда его несли (рывок
 * обратно не в счёт). Рывку нужен свой путь (пятая часть ширины), поэтому щелчок пальцем тост не закрывает.
 */
export function shouldDismissSwipe(dx: number, width: number, velocity: number, ratio = TOAST_SWIPE_RATIO): boolean {
    const distance = Math.abs(dx);
    if (distance === 0 || !(width > 0)) {
        return false;
    }
    const share = Number.isFinite(ratio) ? Math.min(Math.max(ratio, 0.05), 1) : TOAST_SWIPE_RATIO;
    const sameWay = Math.sign(velocity) === Math.sign(dx);
    return distance >= width * share || (sameWay && Math.abs(velocity) >= TOAST_SWIPE_FLING_SPEED && distance >= width * Math.min(TOAST_SWIPE_FLING_MIN_RATIO, share));
}
