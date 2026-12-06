import { shallowReactive } from 'vue';

/**
 * Built-in icons: 24x24, a 2px round stroke, `currentColor`, so an icon follows the text colour and the font size.
 * They live under the reserved prefix `tao-` (`<TaoIcon name="tao-check" />`), so they never clash with the names of
 * your own icon font (`name="check"` still means `icon-check` of your font) or with icons you register.
 *
 * Встроенные иконки: 24x24, обводка 2px со скруглениями, `currentColor`: иконка следует цвету и размеру текста.
 * Живут под зарезервированной приставкой `tao-` (`<TaoIcon name="tao-check" />`), поэтому не пересекаются с именами
 * вашего шрифта (`name="check"` по-прежнему значит `icon-check` из вашего шрифта) и с зарегистрированными иконками.
 */
export interface TaoIconDef {
    /** The inner markup of the `<svg>` (paths, circles). Trusted: it is written by the library or by your app. / Внутренняя разметка `<svg>`. */
    body: string;
    /** `0 0 24 24` unless the icon is drawn on another grid. / `0 0 24 24`, если не другая сетка. */
    viewBox?: string;
    /**
     * Only straight horizontal and vertical lines through the middle (a plus, a minus). Scaled down, such a line falls
     * between two pixels and goes soft; with `grid` it is drawn 2 screen pixels wide and snapped to the pixel grid.
     * Только прямые линии через середину (плюс, минус). При уменьшении такая линия ложится между пикселями и мылится;
     * с `grid` она рисуется шириной 2 экранных пикселя и привязывается к пиксельной сетке.
     */
    grid?: boolean;
}

/** Prefix of the built-in icon names. / Приставка имён встроенных иконок. */
export const TAO_ICON_PREFIX = 'tao-';

const dot = (cx: number, cy: number, r = 1.4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;

const builtin: Record<string, TaoIconDef> = {
    check: { body: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' },
    close: { body: '<path d="M6 6l12 12M18 6L6 18"/>' },
    plus: { body: '<path d="M12 5v14M5 12h14"/>', grid: true },
    minus: { body: '<path d="M5 12h14"/>', grid: true },
    'chevron-up': { body: '<path d="M6 15l6-6 6 6"/>' },
    'chevron-down': { body: '<path d="M6 9l6 6 6-6"/>' },
    'chevron-left': { body: '<path d="M15 6l-6 6 6 6"/>' },
    'chevron-right': { body: '<path d="M9 6l6 6-6 6"/>' },
    'arrow-up': { body: '<path d="M12 19V5M6 11l6-6 6 6"/>' },
    'arrow-down': { body: '<path d="M12 5v14M6 13l6 6 6-6"/>' },
    sort: { body: '<path d="M7 5v14M3.5 15.5 7 19l3.5-3.5M17 19V5M13.5 8.5 17 5l3.5 3.5"/>' },
    search: { body: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>' },
    eye: { body: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>' },
    'eye-off': { body: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>' },
    'more-vertical': { body: dot(12, 5) + dot(12, 12) + dot(12, 19) },
    'more-horizontal': { body: dot(5, 12) + dot(12, 12) + dot(19, 12) },
    grip: { body: dot(9, 6) + dot(15, 6) + dot(9, 12) + dot(15, 12) + dot(9, 18) + dot(15, 18) },
    play: { body: '<path d="M7.5 5v14l11-7z" fill="currentColor"/>' },
    pause: { body: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>' },
    'skip-back': { body: '<path d="M19 5.5v13L9.5 12z" fill="currentColor"/><path d="M6 5.5v13"/>' },
    copy: { body: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2h3"/>' },
    sun: { body: '<circle cx="12" cy="12" r="4.25"/><path d="M12 3.75L12 1M18.45 6.86L20.6 5.14M20.04 13.84L22.72 14.45M15.58 19.43L16.77 21.91M8.42 19.43L7.23 21.91M3.96 13.84L1.28 14.45M5.55 6.86L3.4 5.14"/>' },
    moon: { body: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>' },
    // a globe: the language of the interface, beside sun / moon / monitor for the theme / глобус: язык интерфейса, рядом с sun / moon / monitor для темы
    globe: { body: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>' },
    monitor: { body: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 16.5v4"/>' },
    calendar: { body: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>' },
    info: { body: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/>' + dot(12, 7.8, 1.1) },
    // a question in a circle: «what is this field?», a hint behind the label / вопрос в круге: «что это за поле?», подсказка у подписи
    help: { body: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.4"/>' + dot(12, 16.8, 1.1) },
    'alert-triangle': { body: '<path d="M12 4L2.8 19.5h18.4z"/><path d="M12 10v4.5"/>' + dot(12, 17.2, 1.1) },
    'x-circle': { body: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>' },
    circle: { body: '<circle cx="12" cy="12" r="7.5"/>' },
    'circle-dashed': { body: '<circle cx="12" cy="12" r="7.5" stroke-dasharray="24 12"/>' },
    'check-circle': { body: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16 9.5"/>' },
    folder: { body: '<path d="M3.5 7a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2V17a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>' },
    'align-left': { body: '<path d="M4 6.5h16M4 12h10M4 17.5h16"/>', grid: true },
    'align-center': { body: '<path d="M4 6.5h16M7 12h10M4 17.5h16"/>', grid: true },
    'align-right': { body: '<path d="M4 6.5h16M10 12h10M4 17.5h16"/>', grid: true },
    // app actions / действия приложения
    settings: {
        body: '<circle cx="12" cy="12" r="3"/><path d="M12 3l1.6 2.4 2.8-.6.6 2.8L19.4 9 18.6 12l.8 3-2.4 1.4-.6 2.8-2.8-.6L12 21l-1.6-2.4-2.8.6-.6-2.8L4.6 15l.8-3-.8-3 2.4-1.4.6-2.8 2.8.6z"/>',
    },
    edit: { body: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 00-3-3L5 17z"/><path d="M14.5 7.5l2 2"/>' },
    trash: { body: '<path d="M4 7h16M10 3.5h4"/><path d="M6.5 7l.9 12.6a1.5 1.5 0 001.5 1.4h6.2a1.5 1.5 0 001.5-1.4L17.5 7"/><path d="M10 11v6M14 11v6"/>' },
    bell: { body: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>' },
    tag: { body: '<path d="M3.5 12.6V4.5a1 1 0 011-1h8.1l8 8a1.4 1.4 0 010 2l-7 7a1.4 1.4 0 01-2 0z"/>' + dot(8, 8) },
    repeat: { body: '<path d="M4 12V9.5A3.5 3.5 0 017.5 6H20M17 3l3 3-3 3"/><path d="M20 12v2.5a3.5 3.5 0 01-3.5 3.5H4M7 21l-3-3 3-3"/>' },
    undo: { body: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>' },
    redo: { body: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>' },
    // an eyedropper: the tip at the lower left, the bulb at the upper right / пипетка: кончик внизу слева, колба вверху справа
    pipette: { body: '<path d="M11.5 8.5L6 14l-2.5 6.5L10 18l5.5-5.5z"/><path d="M10 7l7 7"/><circle cx="16.5" cy="7.5" r="3.5" fill="currentColor"/>' },
    file: { body: '<path d="M14 3.5H7.5A1.5 1.5 0 006 5v14a1.5 1.5 0 001.5 1.5h9A1.5 1.5 0 0018 19V7.5z"/><path d="M14 3.5v4h4"/>' },
};

/** Icons registered by the app, by any name that does not start with `tao-`. / Иконки приложения под любым именем без `tao-`. */
const registered = shallowReactive<Record<string, TaoIconDef>>({});

/**
 * Registers your own SVG icons: `registerTaoIcons({ rocket: { body: '<path d="..."/>' } })`, then `<TaoIcon name="rocket" />`.
 * The names must not start with `tao-`: that prefix belongs to the built-in set.
 * Регистрирует ваши SVG-иконки. Имена не должны начинаться с `tao-`: приставка принадлежит встроенному набору.
 */
export function registerTaoIcons(icons: Record<string, TaoIconDef>) {
    for (const [name, def] of Object.entries(icons)) {
        if (name.startsWith(TAO_ICON_PREFIX)) {
            throw new Error(`[TaoUI] registerTaoIcons: "${name}" starts with the reserved prefix "${TAO_ICON_PREFIX}"`);
        }
        registered[name] = def;
    }
}

/** The SVG definition behind a name, or undefined: then TaoIcon falls back to the `icon-<name>` font class. / Описание SVG или undefined. */
export function resolveTaoIcon(name: string): TaoIconDef | undefined {
    return name.startsWith(TAO_ICON_PREFIX) ? builtin[name.slice(TAO_ICON_PREFIX.length)] : registered[name];
}

/** Names of the built-in icons, with the prefix. / Имена встроенных иконок с приставкой. */
export const taoIconNames = Object.keys(builtin).map((name) => TAO_ICON_PREFIX + name);
