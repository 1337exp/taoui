import type { TaoSurface } from '../surface';

export type TaoToastType = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

export type TaoToastPosition =
    | 'topRight'
    | 'topLeft'
    | 'topCenter'
    | 'bottomRight'
    | 'bottomLeft'
    | 'bottomCenter'
    | 'center';

/** The way a toast may be swiped off. / Куда тост можно смахнуть. */
export type TaoToastSwipeDirection = 'up' | 'down' | 'left' | 'right';

export type TaoToastDisplayMode = 'once' | 'replace';

export interface TaoToastAction {
    label: string;
    onClick: () => void;
}

export interface TaoToastRecord {
    id: string;
    type: TaoToastType;
    title: string;
    message: string;
    icon: string;
    timeout: number;
    position: TaoToastPosition;
    closable: boolean;
    progress: boolean;
    /** Not set (a record made by hand before 6.4): swiped away, as by default. / Не задано (запись, собранная вручную до 6.4): смахивается, как по умолчанию. */
    swipeToClose?: boolean;
    /** Not set: by the position of the toast, towards its nearest edge. / Не задано: по позиции тоста, к ближайшему краю. */
    swipeDirections?: TaoToastSwipeDirection[] | undefined;
    surface: TaoSurface;
    displayMode?: TaoToastDisplayMode;
    dedupeId?: string;
    actions: TaoToastAction[];
    onClosed?: () => void;
    /** Work in progress: a spinner instead of the icon, no timeout. / Идёт работа: кольцо вместо иконки, без таймаута. */
    loading?: boolean;
}

/** The texts of `toast.promise`: a function gets the result or the error. / Тексты `toast.promise`. */
export interface TaoToastPromiseTexts<T> {
    loading: string;
    success: string | ((value: T) => string);
    error: string | ((error: unknown) => string);
}

export interface TaoToastDefaults {
    position: TaoToastPosition;
    timeout: number;
    closable: boolean;
    progress: boolean;
    /** `true` by default: a toast is swiped away, towards its nearest edge. / По умолчанию `true`: тост смахивают к ближайшему краю. */
    swipeToClose: boolean;
    /** Not set: by the position of the toast (`swipeDirectionsFor`). / Не задано: по позиции тоста. */
    swipeDirections?: TaoToastSwipeDirection[] | undefined;
    /** Not set: the text of the locale in effect. / Не задан: текст действующей локали. */
    closeLabel?: string | undefined;
    /** `glass` by default; `flat` turns it off. / По умолчанию `glass`; `flat` выключает. */
    surface: TaoSurface;
}

/** What `toast({...})` takes: one object. `message` or `title` is needed, or nothing is shown. / Что берёт `toast({...})`: один объект. Нужен `message` или `title`, иначе ничего не покажется. */
export interface TaoToastOptions {
    message?: string;
    /** `info` by default; `neutral` has no colour. / По умолчанию `info`; `neutral` без цвета. */
    type?: TaoToastType;
    /** Work in progress: a spinner instead of the icon, no timeout; finish it with a toast of the same `id` and `replace`. / Идёт работа: кольцо вместо иконки, без таймаута. */
    loading?: boolean;
    title?: string;
    timeout?: number;
    position?: TaoToastPosition;
    icon?: string;
    closable?: boolean;
    progress?: boolean;
    /** Swipe the toast away (a finger or a mouse); `true` by default, `false` keeps it. / Смахивание тоста; по умолчанию `true`, `false` оставляет тост. */
    swipeToClose?: boolean;
    /**
     * The ways it may be swiped off: towards the nearest edge by default (up at the top, down at the bottom, and sideways in a corner,
     * towards that side). A sideways swipe at the edge of a narrow screen is the «back» gesture of the phone, so a centred toast goes
     * up or down only. `[]` is the same as `swipeToClose: false`.
     * Куда его можно смахнуть: по умолчанию к ближайшему краю (вверх у верхнего, вниз у нижнего, в углу ещё вбок, в ту сторону).
     */
    swipeDirections?: TaoToastSwipeDirection[];
    surface?: TaoSurface;
    id?: string;
    once?: boolean;
    replace?: boolean;
    actions?: TaoToastAction[];
    onClosed?: () => void;
}

/** What `toast(...)` gives back: its id (the given one, else its own) and a way to close it. / Что отдаёт `toast(...)`: id и способ закрыть. */
export interface TaoToastHandle {
    id: string;
    dismiss(): void;
}
