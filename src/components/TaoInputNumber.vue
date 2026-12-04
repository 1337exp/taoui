<script lang="ts" setup>
import TaoIcon from './TaoIcon.vue';
import { useControlAttrs } from '../controlAttrs';
import { computed, ref, watch } from 'vue';
import { nativeFieldAttrs, useField } from '../formField';
import { sizeClass, type TaoSize } from '../size';
import { useLocaleText } from '../locale';
import { decimalsOf, normalizeNumber } from '../primitives/number';
import { warnRemoved } from '../deprecate';

defineOptions({ name: 'TaoInputNumber', inheritAttrs: false });
// 5.x names the parent may still pass: said once in dev, since an untyped template shows no error / имена из 5.x, которые родитель мог оставить: один раз в dev, шаблон без типов ошибки не покажет
warnRemoved('TaoInputNumber', { error: 'use `invalid` for the red frame (`error` is only the text of `TaoFormField`)' });

// the attributes go to the control, the looks to the wrapper (see controlAttrs.ts)
// атрибуты — элементу управления, внешний вид — обёртке
const { rootAttrs, controlAttrs } = useControlAttrs();

const props = withDefaults(
    defineProps<{
        min?: number;
        max?: number;
        step?: number;
        precision?: number;
        disabled?: boolean;
        /** Red frame. The message goes to TaoFormField `error`. / Красная рамка. Текст ошибки — в `error` у TaoFormField. */
        /** The id of the control, which the label of a `TaoFormField` points at. / id элемента: на него указывает подпись `TaoFormField`. */
        id?: string;
        /** The name in a form: the value goes into `FormData` and a native submit. / Имя в форме: значение попадает в `FormData` и нативную отправку. */
        name?: string;
        /** The field must be filled in (native `required`). / Поле обязательно (нативный `required`). */
        required?: boolean;
        /** Takes the focus when it appears. / Берёт фокус, когда появляется. */
        autofocus?: boolean;
        /** The value can be looked at, selected and sent, not changed. / Значение можно смотреть, выделять и отправлять, но не менять. */
        readOnly?: boolean;
        invalid?: boolean;
        /** Control size, same scale as TaoButton; without it — the size of ancestors. / Размер, шкала как у TaoButton; без него — размер предков. */
        size?: TaoSize;
        placeholder?: string;
        /**
         * `outline` — a frame, `filled` — a fill only, `plain` — no frame, no fill, as on TaoInput: a field that reads as
         * text, its error a red line under the text.
         * `outline` — рамка, `filled` — только заливка, `plain` — без рамки и заливки, как у TaoInput: поле читается как
         * текст, его ошибка — красная черта под текстом.
         */
        variant?: 'outline' | 'filled' | 'plain';
        controls?: boolean;
        incrementLabel?: string;
        decrementLabel?: string;
        /**
         * How the number reads at rest, e.g. with digit groups: `(v) => v.toLocaleString()` shows `400 000`. While the field has
         * the focus it holds the plain number the user types; the text is also the `aria-valuetext`. Group separators that are
         * spaces (`400 000`, also a no-break space) are taken when typed or pasted.
         * Как число читается в покое, например с разрядами: `(v) => v.toLocaleString()` показывает `400 000`. Пока поле в фокусе,
         * в нём простое число, которое набирают; текст идёт и в `aria-valuetext`. Разделители разрядов пробелами (`400 000`, и
         * неразрывным тоже) принимаются при наборе и вставке.
         */
        format?: (value: number) => string;
    }>(),
    {
        step: 1,
        disabled: false,
        invalid: false,
        placeholder: '',
        controls: true,
        variant: 'outline',
    },
);

const model = defineModel<number | null>({ default: null });
const l10n = useLocaleText(props, 'inputNumber');

const emit = defineEmits<{
    /**
     * The user finished an edit: blur, Enter, ± button, arrow key. Fires once per action (typing emits only update:modelValue),
     * so forms can save or push an undo step here. / Правка закончена: blur, Enter, кнопка ±, стрелка. Один раз на действие
     * (при наборе уходит только update:modelValue): здесь удобно сохранять или делать шаг отмены.
     */
    commit: [value: number | null];
    blur: [event: FocusEvent];
    focus: [event: FocusEvent];
}>();

const { field, controlId, isInvalid, describedBy } = useField(props);

const focused = ref(false);
const draft = ref(toDraft(model.value));

/** Last value this field emitted itself: tells typing apart from a change made elsewhere. / Последнее значение, которое поле отдало само: так отличаем набор от правки снаружи. */
let emitted: number | null | undefined;
/** The value last committed, or the one that came from outside: a blur that finds the same commits nothing. / Последнее зафиксированное значение или пришедшее снаружи. */
let committed: number | null | undefined = model.value;

// While the field is focused its text is the user's draft and survives the echo of its own value. A value that came from
// elsewhere (a slider, another field) replaces the draft, otherwise blur would commit the stale text over it.
// Пока поле в фокусе, текст это черновик пользователя и переживает эхо собственного значения. Значение, пришедшее
// снаружи (слайдер, другое поле), заменяет черновик: иначе blur записал бы устаревший текст поверх него.
watch(
    () => model.value,
    (value) => {
        // the echo of our own write is taken once: a later value that equals it (a redo after an undo) is a change from outside
        // эхо собственной записи забирается один раз: позднее такое же значение (возврат после отмены) это правка снаружи
        const own = value === emitted;
        emitted = undefined;
        if (!own) {
            committed = value;
        }
        if (!focused.value || !own) {
            draft.value = toDraft(value);
        }
    },
);

/** Remembers what this field wrote, and forgets it after a macrotask: a value the parent refused never comes back as an echo. / Запоминает, что поле записало, и забывает через макрозадачу: отвергнутое родителем эхом не вернётся. */
function markEmitted(value: number | null) {
    emitted = value;
    setTimeout(() => {
        if (emitted === value) {
            emitted = undefined;
        }
    });
}

// round to the precision (the decimals of the step by default), clamp to the bounds, round again
// округлить до точности (по умолчанию знаков у шага), зажать границами, округлить ещё раз
function clamp(value: number) {
    return normalizeNumber(value, { min: props.min, max: props.max, precision: props.precision ?? decimalsOf(props.step) });
}

function toDraft(value: number | null | undefined) {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return '';
    }
    return String(value);
}

function parseDraft(text: string): number | null | 'incomplete' {
    const trimmed = text.trim().replace(',', '.');
    if (trimmed === '') {
        return null;
    }
    if (trimmed === '-' || trimmed === '.' || trimmed === '-.') {
        return 'incomplete';
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
        return 'incomplete';
    }
    return parsed;
}

/** Spaces between digit groups, typed or pasted (`400 000`, a no-break or a narrow space): not a part of the number. / Пробелы между разрядами: не часть числа. */
const GROUP_SPACES = /[\s  ]/g;

function isAllowed(text: string) {
    return /^-?\d*([.,]\d*)?$/.test(text);
}

/** Applies a finished value: normalises, emits update:modelValue and commit. / Применяет готовое значение. */
function commit(value: number | null, fromKey = false) {
    const next = value === null ? null : clamp(value);
    markEmitted(next);
    model.value = next;
    draft.value = toDraft(next);
    // a held arrow is one action: its steps are written at once and the commit comes with the keyup
    // зажатая стрелка это одно действие: шаги пишутся сразу, а commit приходит с keyup
    if (fromKey) {
        keyRun = next;
        return;
    }
    // once per finished edit, and only for a number that is not the one last committed (Enter, then the blur that follows)
    // раз за законченную правку и только для числа, не равного последнему зафиксированному (Enter, потом уход из поля)
    if (next !== committed) {
        committed = next;
        emit('commit', next);
    }
}

/** The value written by an arrow that is still down; its keyup (or the blur) commits it. / Значение от стрелки, пока она нажата: commit даёт её keyup (или blur). */
let keyRun: number | null | undefined;

function onKeyup(event: KeyboardEvent) {
    if (keyRun !== undefined && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
        const value = keyRun;
        keyRun = undefined;
        commit(value);
    }
}

function bump(direction: 1 | -1, fromKey = false) {
    if (props.disabled || props.readOnly) {
        return;
    }
    const base = model.value ?? 0;
    commit(base + direction * props.step, fromKey);
}

function onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    const text = target.value.replace(GROUP_SPACES, '');
    // the draft may already hold the text without the spaces: write it back, or the spaces stay on the screen
    // черновик может уже держать текст без пробелов: вернуть его в поле, иначе пробелы останутся на экране
    if (text !== target.value && isAllowed(text)) {
        target.value = text;
    }
    if (!isAllowed(text)) {
        return;
    }
    draft.value = text;
    const parsed = parseDraft(text);
    if (parsed !== 'incomplete') {
        const typed = parsed === null ? null : clamp(parsed);
        markEmitted(typed);
        model.value = typed;
    }
}

function onFocus(event: FocusEvent) {
    focused.value = true;
    emit('focus', event);
}

function onBlur(event: FocusEvent) {
    keyRun = undefined;
    focused.value = false;
    if (!props.readOnly) {
        const parsed = parseDraft(draft.value);
        commit(parsed === 'incomplete' ? null : parsed);
    }
    emit('blur', event);
}

function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
        if (!props.readOnly) {
            const parsed = parseDraft(draft.value);
            commit(parsed === 'incomplete' ? null : parsed);
        }
        return;
    }
    if (event.key === 'ArrowUp') {
        event.preventDefault();
        bump(1, true);
        return;
    }
    if (event.key === 'ArrowDown') {
        event.preventDefault();
        bump(-1, true);
    }
}

// at rest the formatted number; while focused the draft the user types / в покое отформатированное число, в фокусе черновик
const formatted = computed(() => (props.format && model.value !== null && !Number.isNaN(model.value) ? props.format(model.value) : undefined));
const shown = computed(() => (formatted.value !== undefined && !focused.value ? formatted.value : draft.value));

const atMin = computed(() => props.min !== undefined && (model.value ?? 0) <= props.min);
const atMax = computed(() => props.max !== undefined && (model.value ?? 0) >= props.max);
</script>

<template>
    <div v-bind="rootAttrs()" class="tao-input-number" :class="[sizeClass(size), { [`tao-input-number--${variant}`]: variant !== 'outline', 'tao-input-number--invalid': isInvalid, 'tao-input-number--controls': controls }]">
        <input
            v-bind="{ ...controlAttrs(), ...nativeFieldAttrs(props) }"
            :id="controlId"
            class="tao-input-number__input"
            type="text"
            inputmode="decimal"
            role="spinbutton"
            :value="shown"
            :placeholder="placeholder"
            :disabled="disabled"
            :aria-invalid="isInvalid || undefined"
            :aria-describedby="describedBy"
            :aria-valuenow="model ?? undefined"
            :aria-valuetext="formatted"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :autocomplete="(controlAttrs().autocomplete as string | undefined) ?? 'off'"
            @input="onInput"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeydown"
            @keyup="onKeyup"
        />
        <div v-if="controls" class="tao-input-number__steppers">
            <button
                type="button"
                class="tao-input-number__step"
                :aria-label="l10n.incrementLabel"
                tabindex="-1"
                :disabled="disabled || readOnly || atMax"
                @click="bump(1)"
            >
                <span aria-hidden="true">
                    <slot name="increment-icon"><TaoIcon name="tao-plus" /></slot>
                </span>
            </button>
            <button
                type="button"
                class="tao-input-number__step"
                :aria-label="l10n.decrementLabel"
                tabindex="-1"
                :disabled="disabled || readOnly || atMin"
                @click="bump(-1)"
            >
                <span aria-hidden="true">
                    <slot name="decrement-icon"><TaoIcon name="tao-minus" /></slot>
                </span>
            </button>
        </div>
    </div>
</template>

<style scoped>
.tao-input-number {
    position: relative;
    display: flex;
    width: 100%;
    /* the root box is the silhouette of the field: a surface, a shadow or an outline put on it follows the corners
       коробка корня это силуэт поля: поверхность, тень или контур на нём идут за углами */
    border-radius: var(--tao-radius-control);
}

.tao-input-number__input {
    width: 100%;
    height: var(--tao-control-height);
    padding: 0 var(--tao-control-padding-x);
    border: 1px solid var(--tao-color-border-strong);
    border-radius: var(--tao-radius-control);
    background: var(--tao-color-input-bg);
    color: var(--tao-color-input-text);
    font-size: var(--tao-control-font-size);
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    transition: var(--tao-transition-base);
}

/* ---------- Variants, before the states, so a focus or an error still shows / Варианты — до состояний */
/* the 1px border stays, only unseen: the height and the text do not move / рамка в 1px остаётся невидимой */
.tao-input-number--filled .tao-input-number__input {
    border-color: transparent;
    background: color-mix(in srgb, var(--tao-color-text) 7%, transparent);
}

.tao-input-number--plain .tao-input-number__input {
    padding-left: 0;
    border-color: transparent;
    background: transparent;
}

.tao-input-number--controls .tao-input-number__input {
    padding-right: 34px;
}

.tao-input-number__input::placeholder {
    color: var(--tao-color-input-placeholder);
}

.tao-input-number__input:focus {
    outline: none;
    border-color: var(--tao-color-accent);
    box-shadow: 0 0 0 2px var(--tao-color-accent-subtle-hover);
}

.tao-input-number__input:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    color: var(--tao-color-input-disabled-text);
    background: var(--tao-color-input-disabled-bg);
}

.tao-input-number--invalid .tao-input-number__input {
    border-color: var(--tao-color-danger);
}

.tao-input-number--invalid .tao-input-number__input:focus {
    box-shadow: 0 0 0 2px var(--tao-color-danger-subtle);
}

/* a plain field stays text while it is edited: the caret shows the focus; an error is a red line under the text */
/* поле plain остаётся текстом и в правке: фокус показывает каретка; ошибка — красная черта под текстом */
.tao-input-number--plain .tao-input-number__input:focus,
.tao-input-number--plain.tao-input-number--invalid .tao-input-number__input {
    border-color: transparent;
    border-radius: 0;
    box-shadow: none;
}

.tao-input-number--plain.tao-input-number--invalid .tao-input-number__input {
    box-shadow: inset 0 -1px 0 var(--tao-color-danger);
}

.tao-input-number--plain .tao-input-number__input:disabled {
    background: transparent;
}

.tao-input-number__steppers {
    position: absolute;
    top: 1px;
    right: 1px;
    bottom: 1px;
    display: flex;
    flex-direction: column;
    width: 28px;
    border-left: 1px solid var(--tao-color-border);
}

.tao-input-number__step {
    flex: 1;
    /* A small field is only ~24px inside: let each half shrink and clip the glyph instead of overflowing */
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0;
    overflow: hidden;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--tao-color-text-muted);
    font: inherit;
    /* the icon follows the height of the field, not its text: 10px at medium, it grows with the size and the density
       иконка следует высоте поля, а не тексту: 10px в medium, растёт вместе с размером и плотностью */
    font-size: max(8px, calc(var(--tao-control-height) * 0.28));
    line-height: 1;
    cursor: pointer;
}

/*
 * A 24-grid icon squeezed to 10px gets a 0.8px line between two pixels: soft edges.
 * TaoIcon icons here keep a 1.5px line on the screen whatever their size, snapped to the pixel grid.
 * Иконка на сетке 24, ужатая до 10px, получает линию 0.8px между пикселями: мыльные края.
 * TaoIcon здесь держат линию 1.5px на экране при любом размере, привязанную к пикселям.
 */
.tao-input-number__step :deep(.tao-icon__svg) {
    shape-rendering: crispEdges;
}

.tao-input-number__step :deep(.tao-icon__svg *) {
    vector-effect: non-scaling-stroke;
    stroke-width: 1.5px;
}

.tao-input-number__step + .tao-input-number__step {
    border-top: 1px solid var(--tao-color-border);
}

/* without a frame the steppers lose their lines too / без рамки у кнопок шага нет и линий */
.tao-input-number--plain .tao-input-number__steppers,
.tao-input-number--plain .tao-input-number__step + .tao-input-number__step {
    border-color: transparent;
}

.tao-input-number__step:hover:not(:disabled) {
    color: var(--tao-color-text-strong);
    background: var(--tao-color-hover);
}

.tao-input-number__step:focus-visible {
    outline: 2px solid var(--tao-color-accent);
    outline-offset: -2px;
}

.tao-input-number__step:disabled {
    cursor: not-allowed;
    opacity: 0.4;
}
</style>
