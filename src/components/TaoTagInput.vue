<script lang="ts" setup>
import { computed, nextTick, onMounted, onUpdated, ref, watch } from 'vue';
import { useControlAttrs } from '../controlAttrs';
import { usePopup } from '../primitives/usePopup';
import { useField } from '../formField';
import TaoFormValue from './TaoFormValue.vue';
import TaoTag from './TaoTag.vue';
import { densityClass } from '../density';
import { sizeClass, type TaoSize } from '../size';
import { formatText, useTaoLocale } from '../locale';
import { addTags, matchSuggestions, splitTags, TAG_SEPARATORS, tagKey } from '../tagInput';
import type { TaoSelectItem } from '../select';

defineOptions({ name: 'TaoTagInput', inheritAttrs: false });

// the attributes go to the input (aria-label, autocomplete, listeners), the looks to the wrapper (see controlAttrs.ts)
// атрибуты — полю ввода, внешний вид — обёртке
const { rootAttrs, controlAttrs } = useControlAttrs();

const props = withDefaults(
    defineProps<{
        placeholder?: string;
        disabled?: boolean;
        /** The tags are seen and sent with the form, not changed: no typing, no crosses. / Метки видны и уходят с формой, но не меняются. */
        readOnly?: boolean;
        /** The most tags; what does not fit stays in the input. / Предел числа меток; что не влезло, остаётся в поле. */
        max?: number;
        /** Control size, same scale as TaoInput; without it — the size of ancestors. / Размер, шкала как у TaoInput; без него — размер предков. */
        size?: TaoSize;
        /** Tags to offer under the field, as TaoCombobox does. / Подсказки под полем, как у TaoCombobox. */
        suggestions?: string[];
        /**
         * References instead of words: the model holds the ids of these items (as strings), a tag shows the label. Only
         * an item can become a tag; an id with no item stays as a quiet «Not found» tag that can be removed.
         * `suggestions` is not used then.
         * Ссылки вместо слов: в модели лежат id этих записей (строками), метка показывает подпись. Меткой становится
         * только запись; id без записи остаётся тихой меткой «Не найдено», её можно убрать. `suggestions` тогда не нужен.
         */
        items?: TaoSelectItem[];
        /**
         * With `items`: a text that names no item can be added as a new one. Enter or the «Add …» row sends `create`
         * with the text; the app makes the item and puts its id into the model. Leaving the field never creates.
         * С `items`: текст, которому нет записи, можно добавить новой. Enter или строка «Добавить …» шлёт `create` с
         * текстом; приложение заводит запись и кладёт её id в модель. Уход из поля ничего не создаёт.
         */
        allowCreate?: boolean;
        id?: string;
        name?: string;
        required?: boolean;
        autofocus?: boolean;
        invalid?: boolean;
    }>(),
    { placeholder: '', disabled: false, readOnly: false, suggestions: () => [], items: undefined, allowCreate: false, invalid: false },
);

const emit = defineEmits<{
    /** With `items` and `allowCreate`: make an item of this text and add its id. / Завести запись из этого текста и добавить её id. */
    create: [text: string];
}>();

const model = defineModel<string[]>({ default: () => [] });
const locale = useTaoLocale();
const t = computed(() => locale.value.tagInput);

const { controlId, isInvalid, describedBy, localId } = useField(props);
const listId = `${localId}-suggestions`;

const fieldRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const text = ref('');
const selected = ref(-1);
const repeatedIndex = ref(-1);
const liveText = ref('');
const open = ref(false);
const activeIndex = ref(-1);

const editable = computed(() => !props.disabled && !props.readOnly);
/** The model holds ids of `items`. / В модели id записей `items`. */
const byIds = computed(() => props.items !== undefined);
const itemById = computed(() => new Map((props.items ?? []).map((item) => [String(item.id), item])));
const hasSuggestions = computed(() => byIds.value || props.suggestions.length > 0);

/** A tag missing from `items`: the entry it pointed at is gone. / Метка, которой нет в `items`: запись пропала. */
const isMissing = (tag: string) => byIds.value && !itemById.value.has(tag);
/** What a tag shows and is heard as. / Что метка показывает и как её слышно. */
const tagText = (tag: string) => (byIds.value ? (itemById.value.get(tag)?.label ?? t.value.missingText) : tag);

type Row = { kind: 'option'; value: string; label: string } | { kind: 'create'; text: string };
const matches = computed((): Row[] => {
    if (!byIds.value) {
        return matchSuggestions(props.suggestions, model.value, text.value).map((item) => ({ kind: 'option', value: item, label: item }));
    }
    const taken = new Set(model.value);
    const needle = tagKey(text.value);
    const rows: Row[] = (props.items ?? [])
        .filter((item) => !item.disabled && !taken.has(String(item.id)) && (!needle || tagKey(item.label).includes(needle)))
        .map((item) => ({ kind: 'option', value: String(item.id), label: item.label }));
    if (props.allowCreate && needle && !(props.items ?? []).some((item) => tagKey(item.label) === needle)) {
        rows.push({ kind: 'create', text: text.value.trim() });
    }
    return rows;
});

const { style: listStyle, update: updatePosition, panelSize, panelDensity } = usePopup({
    open,
    anchor: fieldRef,
    panel: panelRef,
    matchWidth: true,
    scale: () => props.size,
    onDismiss: () => closeList(),
    onEscape: () => closeList(),
});

function say(message: string) {
    // emptied first, so the same message is heard again / сначала пусто, чтобы то же сообщение прозвучало снова
    liveText.value = '';
    void nextTick(() => (liveText.value = message));
}

function closeList() {
    open.value = false;
    activeIndex.value = -1;
}

async function openList() {
    if (!editable.value || !hasSuggestions.value || !matches.value.length) {
        closeList();
        return;
    }
    open.value = true;
    await nextTick();
    updatePosition();
}

watch(matches, (list) => {
    if (!list.length) closeList();
    else if (activeIndex.value >= list.length) activeIndex.value = list.length - 1;
});

watch(
    () => model.value.length,
    (length) => {
        if (selected.value >= length) selected.value = -1;
    },
);

function setText(value: string) {
    text.value = value;
    if (inputRef.value && inputRef.value.value !== value) inputRef.value.value = value;
}

let repeatTimer: ReturnType<typeof setTimeout> | undefined;
/** Adds the candidates; gives back what did not fit. / Добавляет кандидатов; возвращает то, что не поместилось. */
function commit(candidates: string[]): string[] {
    const result = addTags(model.value, candidates, props.max, props.suggestions);
    if (result.added.length) {
        model.value = result.tags;
        say(formatText(t.value.addedText, { text: result.added.join(', ') }));
    }
    if (result.rest.length && props.max !== undefined) {
        say(formatText(t.value.limitText, { count: props.max }));
    } else if (result.repeated.length && !result.added.length) {
        const index = model.value.findIndex((tag) => tagKey(tag) === tagKey(result.repeated[0]!));
        flashRepeated(index, result.repeated[0]!);
    }
    return result.rest;
}

function commitText() {
    const parts = splitTags(text.value);
    setText(parts.length ? commit(parts).join(', ') : '');
}

function flashRepeated(index: number, label: string) {
    repeatedIndex.value = index;
    clearTimeout(repeatTimer);
    repeatTimer = setTimeout(() => (repeatedIndex.value = -1), 700);
    say(formatText(t.value.repeatedText, { text: label }));
}

/** With `items`: adds one id. / С `items`: добавляет один id. */
function addId(id: string) {
    const index = model.value.indexOf(id);
    const label = tagText(id);
    if (index >= 0) {
        flashRepeated(index, label);
    } else if (props.max !== undefined && model.value.length >= props.max) {
        say(formatText(t.value.limitText, { count: props.max }));
    } else {
        model.value = [...model.value, id];
        say(formatText(t.value.addedText, { text: label }));
    }
}

/** With `items`: the typed text names an item (case ignored). / Набранный текст называет запись. */
function itemOfText(): TaoSelectItem | undefined {
    const key = tagKey(text.value);
    return key ? (props.items ?? []).find((item) => !item.disabled && tagKey(item.label) === key) : undefined;
}

function removeAt(index: number) {
    const tag = model.value[index];
    if (tag === undefined || !editable.value) return;
    model.value = model.value.filter((_, i) => i !== index);
    selected.value = -1;
    say(formatText(t.value.removedText, { text: tagText(tag) }));
    inputRef.value?.focus();
}

function select(index: number) {
    selected.value = index;
    const tag = model.value[index];
    if (tag !== undefined) say(formatText(t.value.selectedText, { text: tagText(tag) }));
}

function pick(row: Row) {
    if (row.kind === 'create') emit('create', row.text);
    else if (byIds.value) addId(row.value);
    else commit([row.value]);
    setText('');
    closeList();
}

/** Enter with no row chosen. / Enter без выбранной строки. */
function enterText() {
    if (!byIds.value) {
        commitText();
        return;
    }
    const item = itemOfText();
    if (item) {
        addId(String(item.id));
        setText('');
    } else if (props.allowCreate) {
        emit('create', text.value.trim());
        setText('');
    }
}

function onInput(event: Event) {
    if (!editable.value) return;
    const value = (event.target as HTMLInputElement).value;
    selected.value = -1;
    // with items a comma is part of a name, not a separator / с items запятая часть имени, а не разделитель
    if (!byIds.value && TAG_SEPARATORS.test(value)) {
        const parts = value.split(TAG_SEPARATORS);
        const tail = (parts.pop() ?? '').trimStart();
        const rest = commit(parts);
        setText([...rest, tail].filter(Boolean).join(', '));
    } else {
        text.value = value;
    }
    activeIndex.value = -1;
    if (text.value.trim()) void openList();
    else closeList();
}

function onPaste(event: ClipboardEvent) {
    if (!editable.value || byIds.value) return;
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!TAG_SEPARATORS.test(pasted)) return;
    event.preventDefault();
    const input = inputRef.value;
    const start = input?.selectionStart ?? text.value.length;
    const end = input?.selectionEnd ?? start;
    const whole = text.value.slice(0, start) + pasted + text.value.slice(end);
    setText(commit(splitTags(whole)).join(', '));
    selected.value = -1;
    closeList();
}

function onKeydown(event: KeyboardEvent) {
    if (!editable.value || event.isComposing) return;
    const input = inputRef.value;
    const atStart = !input || (input.selectionStart === 0 && input.selectionEnd === 0);
    const count = model.value.length;
    switch (event.key) {
        case 'Enter':
            if (open.value && activeIndex.value >= 0 && matches.value[activeIndex.value]) {
                event.preventDefault();
                pick(matches.value[activeIndex.value]!);
            } else if (text.value.trim()) {
                // an empty Enter is left to the form / пустой Enter остаётся форме
                event.preventDefault();
                enterText();
                closeList();
            }
            return;
        case ',':
            if (byIds.value) return;
            event.preventDefault();
            commitText();
            closeList();
            return;
        case 'Backspace':
            if (selected.value >= 0) {
                event.preventDefault();
                removeAt(selected.value);
            } else if (text.value === '' && count) {
                event.preventDefault();
                select(count - 1);
            }
            return;
        case 'Delete':
            if (selected.value >= 0) {
                event.preventDefault();
                removeAt(selected.value);
            }
            return;
        case 'ArrowLeft':
            if (selected.value >= 0) {
                event.preventDefault();
                if (selected.value > 0) select(selected.value - 1);
            } else if (atStart && count) {
                event.preventDefault();
                select(count - 1);
            }
            return;
        case 'ArrowRight':
            if (selected.value >= 0) {
                event.preventDefault();
                if (selected.value < count - 1) select(selected.value + 1);
                else selected.value = -1;
            }
            return;
        case 'ArrowDown':
        case 'ArrowUp': {
            if (!hasSuggestions.value) return;
            event.preventDefault();
            if (!open.value) {
                void openList();
                activeIndex.value = event.key === 'ArrowDown' ? 0 : matches.value.length - 1;
                return;
            }
            const last = matches.value.length - 1;
            const next = activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1);
            activeIndex.value = next > last ? -1 : next < -1 ? last : next;
            return;
        }
        case 'Escape':
            if (selected.value >= 0 && !open.value) {
                event.preventDefault();
                selected.value = -1;
            }
            return;
        default:
            if (event.key.length === 1) selected.value = -1;
    }
}

function onBlur() {
    selected.value = -1;
    closeList();
    if (!editable.value || !text.value.trim()) return;
    if (!byIds.value) {
        commitText();
        return;
    }
    // a name of an item is added, anything else goes: leaving never creates an entry
    // имя записи добавляется, остальное уходит: уход из поля ничего не создаёт
    const item = itemOfText();
    if (item) addId(String(item.id));
    setText('');
}

/** With `items` a press on the input shows the list: there is a closed set to choose from. / С `items` нажатие показывает список. */
function onInputClick() {
    if (byIds.value && !open.value) void openList();
}

function onFieldMouseDown(event: MouseEvent) {
    if (props.disabled || event.button !== 0 || event.target === inputRef.value) return;
    // the focus stays in the input: a press on a tag or its cross does not take it / фокус остаётся в поле
    event.preventDefault();
    inputRef.value?.focus();
    if (event.target === fieldRef.value) onInputClick();
}

function onTagClick(index: number) {
    if (editable.value) select(index);
}

// the crosses are not tab stops: the arrows and Backspace reach the tags, Tab leaves the field at once
// крестики не в порядке Tab: до меток доходят стрелки и Backspace, Tab сразу уходит из поля
function quietCrosses() {
    fieldRef.value?.querySelectorAll<HTMLElement>('.tao-tag__close').forEach((button) => button.setAttribute('tabindex', '-1'));
}
onMounted(quietCrosses);
onUpdated(quietCrosses);

const activeId = computed(() => (open.value && activeIndex.value >= 0 ? `${listId}-${activeIndex.value}` : undefined));
</script>

<template>
    <div
        v-bind="rootAttrs()"
        class="tao-tag-input"
        :class="[
            sizeClass(size),
            {
                'tao-tag-input--invalid': isInvalid,
                'tao-tag-input--disabled': disabled,
                'tao-tag-input--readonly': readOnly,
            },
        ]"
    >
        <div ref="fieldRef" class="tao-tag-input__field" @mousedown="onFieldMouseDown">
            <ul v-if="model.length" class="tao-tag-input__list" :aria-label="t.listLabel">
                <li v-for="(tag, index) in model" :key="`${index}:${tag}`" class="tao-tag-input__item">
                    <TaoTag
                        class="tao-tag-input__tag"
                        :class="{
                            'tao-tag-input__tag--selected': index === selected,
                            'tao-tag-input__tag--repeated': index === repeatedIndex,
                            'tao-tag-input__tag--missing': isMissing(tag),
                        }"
                        :closable="!disabled && !readOnly"
                        :close-label="formatText(t.removeLabel, { text: tagText(tag) })"
                        @click="onTagClick(index)"
                        @close="removeAt(index)"
                    >{{ tagText(tag) }}</TaoTag>
                </li>
            </ul>
            <input
                v-bind="controlAttrs()"
                :id="controlId"
                ref="inputRef"
                class="tao-tag-input__input"
                type="text"
                :autocomplete="(controlAttrs().autocomplete as string | undefined) ?? 'off'"
                :role="hasSuggestions ? 'combobox' : undefined"
                :aria-autocomplete="hasSuggestions ? 'list' : undefined"
                :aria-expanded="hasSuggestions ? open : undefined"
                :aria-controls="hasSuggestions ? listId : undefined"
                :aria-activedescendant="activeId"
                :aria-invalid="isInvalid || undefined"
                :aria-required="required || undefined"
                :aria-describedby="describedBy"
                :disabled="disabled"
                :readonly="readOnly || undefined"
                :placeholder="model.length ? undefined : placeholder || undefined"
                :value="text"
                @input="onInput"
                @paste="onPaste"
                @keydown="onKeydown"
                @blur="onBlur"
                @click="onInputClick"
            />
        </div>
        <TaoFormValue :name="name" :value="model.length ? model.join(',') : null" :required="required" :disabled="disabled" @focus="inputRef?.focus()" />
        <span class="tao-sr-only" role="status" aria-live="polite">{{ liveText }}</span>

        <Teleport to="body">
            <div
                v-if="open && matches.length"
                ref="panelRef"
                class="tao-tag-input__panel"
                :class="[sizeClass(panelSize), densityClass(panelDensity)]"
                :style="listStyle"
            >
                <ul :id="listId" class="tao-tag-input__options" role="listbox">
                    <li
                        v-for="(row, index) in matches"
                        :id="`${listId}-${index}`"
                        :key="row.kind === 'create' ? '\u0000create' : row.value"
                        class="tao-tag-input__option"
                        :class="{
                            'tao-tag-input__option--active': index === activeIndex,
                            'tao-tag-input__option--create': row.kind === 'create',
                        }"
                        role="option"
                        :aria-selected="index === activeIndex"
                        @mousedown.prevent
                        @click="pick(row)"
                        @mouseenter="activeIndex = index"
                    >{{ row.kind === 'create' ? formatText(locale.combobox.createText, { text: row.text }) : row.label }}</li>
                </ul>
            </div>
        </Teleport>
    </div>
</template>

<style>
.tao-tag-input__panel {
    z-index: var(--tao-z-popup);
    position: fixed;
    overflow: hidden;
    background: var(--tao-color-surface-raised);
    color: var(--tao-color-text);
    border: 1px solid var(--tao-color-border);
    border-radius: var(--tao-radius-panel);
    box-shadow: var(--tao-shadow-overlay);
}

.tao-tag-input__options {
    margin: 0;
    padding: var(--tao-space-1);
    max-height: 240px;
    overflow: auto;
    overscroll-behavior: contain;
    list-style: none;
}

.tao-tag-input__option {
    padding: var(--tao-control-padding-y) var(--tao-control-padding-x);
    border-radius: max(0px, calc(var(--tao-radius-panel) - var(--tao-space-1)));
    font-size: var(--tao-control-font-size);
    cursor: pointer;
    user-select: none;
}

.tao-tag-input__option--active,
.tao-tag-input__option:hover {
    background: var(--tao-color-hover);
}

/* the row that makes a new entry is told apart from the entries / строка, что заводит новую запись, отличается от записей */
.tao-tag-input__option--create {
    color: var(--tao-color-text-muted);
}
</style>

<style scoped>
.tao-tag-input {
    /* one row of tags is exactly as tall as TaoInput / один ряд меток ровно высотой с TaoInput */
    --tao-tag-input-pad: calc((var(--tao-control-height) - 2px - var(--tao-tag-height)) / 2);
    width: 100%;
    border-radius: var(--tao-radius-control);
}

.tao-tag-input__field {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--tao-space-1);
    width: 100%;
    min-height: var(--tao-control-height);
    padding: var(--tao-tag-input-pad);
    border: 1px solid var(--tao-color-border-strong);
    border-radius: var(--tao-radius-control);
    background: var(--tao-color-input-bg);
    color: var(--tao-color-input-text);
    cursor: text;
    transition: var(--tao-transition-base);
}

.tao-tag-input__list {
    display: contents;
    margin: 0;
    padding: 0;
    list-style: none;
}

.tao-tag-input__item {
    display: inline-flex;
    max-width: 100%;
}

.tao-tag-input__tag--selected {
    outline: 2px solid var(--tao-color-accent);
    outline-offset: 1px;
}

/* an id whose entry is gone: quiet, not a warning, so the author sees it and decides
   id, чья запись пропала: тихо, не тревога, автор видит и решает сам */
.tao-tag-input__item .tao-tag-input__tag--missing {
    color: var(--tao-color-text-muted);
    background: transparent;
    border-style: dashed;
    font-style: italic;
}

.tao-tag-input__tag--repeated {
    animation: tao-tag-input-repeated 0.35s var(--tao-ease-base) 2;
}

@keyframes tao-tag-input-repeated {
    50% {
        transform: scale(1.08);
    }
}

.tao-tag-input__input {
    flex: 1 1 4rem;
    min-width: 4rem;
    height: var(--tao-tag-height);
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font-size: var(--tao-control-font-size);
    font-family: inherit;
    outline: none;
}

/* with no tags the text starts where the text of TaoInput does / без меток текст начинается там же, где у TaoInput */
.tao-tag-input__input:first-child {
    padding-inline-start: max(0px, calc(var(--tao-control-padding-x) - var(--tao-tag-input-pad)));
}

.tao-tag-input__input::placeholder {
    color: var(--tao-color-input-placeholder);
}

.tao-tag-input__field:focus-within {
    border-color: var(--tao-color-accent);
    box-shadow: 0 0 0 2px var(--tao-color-accent-subtle-hover);
}

.tao-tag-input--invalid .tao-tag-input__field {
    border-color: var(--tao-color-danger);
}

.tao-tag-input--invalid .tao-tag-input__field:focus-within {
    box-shadow: 0 0 0 2px var(--tao-color-danger-subtle);
}

.tao-tag-input--disabled .tao-tag-input__field {
    opacity: 0.6;
    cursor: not-allowed;
    color: var(--tao-color-input-disabled-text);
    background: var(--tao-color-input-disabled-bg);
}

.tao-tag-input__input:disabled {
    cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
    .tao-tag-input__tag--repeated {
        animation: none;
    }
}
</style>
