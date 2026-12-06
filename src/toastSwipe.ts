/**
 * The swipe of a toast (`toast({ swipeToClose })`): when a touch becomes a swipe, how far the toast follows the finger and when it
 * lets go. Pure, so it is tested without a DOM. The idea is the one of iziToast's `drag`, in the kit's way (pointer events, a fling,
 * a threshold that is a share of the width).
 * Смахивание тоста (`toast({ swipeToClose })`): когда касание становится смахиванием, как далеко тост идёт за пальцем и когда он
 * уходит. Чистая логика, без DOM. Замысел тот же, что у `drag` в iziToast, на манер набора (pointer events, рывок, порог как доля
 * ширины).
 */

/** A pointer position at a time. / Положение указателя в момент времени. */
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

export type SwipeIntent = 'pending' | 'swipe' | 'scroll';

/**
 * What a touch that moved `dx`, `dy` px from where it began is: nothing yet (under the slop), a swipe of the toast (sideways) or a
 * scroll of the page (up and down: the toast is left alone).
 * Чем стало касание, сдвинувшееся на `dx`, `dy` px от начала: пока ничем (меньше порога), смахиванием тоста (вбок) или прокруткой
 * страницы (вверх-вниз: тост не трогаем).
 */
export function swipeIntent(dx: number, dy: number): SwipeIntent {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (Math.max(ax, ay) < TOAST_SWIPE_SLOP) {
        return 'pending';
    }
    return ax >= ay ? 'swipe' : 'scroll';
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
