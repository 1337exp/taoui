<script lang="ts" setup>
import { computed, useSlots } from 'vue';
import { sizeClass, type TaoSize } from '../size';
import { toneClass, type TaoToneName } from '../tone';
import { slotHas } from '../slots';

defineOptions({ name: 'TaoListItem' });

const props = withDefaults(
    defineProps<{
        title?: string;
        description?: string;
        selected?: boolean;
        disabled?: boolean;
        /** Подсветка без selected — курсор / клавиатура. */
        active?: boolean;
        /** Строка-кнопка: Enter/Space, курсор pointer. */
        clickable?: boolean;
        /** Overrides the list size. / Перебивает размер списка. */
        size?: TaoSize;
        /**
         * A status colour of the row (`success`, `danger`, `warning`, `info`): the title keeps it when the row is selected (the selection
         * tint stays, the text does not turn accent).
         * Цвет статуса строки (`success`, `danger`, `warning`, `info`): заголовок сохраняет его, когда строка выбрана (подложка выбора
         * остаётся, текст не становится акцентным).
         */
        tone?: TaoToneName;
        /** `#action` всегда на виду, не только по ховеру. */
        actionAlways?: boolean;
        /**
         * The title and the description wrap onto more lines instead of an ellipsis: a row that says a whole sentence (a note,
         * a warning in a narrow panel). The prefix, the suffix and the action keep to the first line.
         * Заголовок и подпись переносятся на новые строки вместо многоточия: строка, которая говорит целую фразу (замечание,
         * предупреждение в узкой панели). Префикс, суффикс и действие держатся первой строки.
         */
        wrap?: boolean;
    }>(),
    {
        title: '',
        description: '',
        selected: false,
        disabled: false,
        active: false,
        clickable: false,
        actionAlways: false,
        wrap: false,
    },
);

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const slots = useSlots();
// a slot counts when it draws something, not when it merely exists (see src/slots.ts)
const has = (name: string) => slotHas(slots, name);

// asked at render time, not in a computed: the object of slots is not reactive, and a slot given under a condition comes
// and goes with the render of the parent / спрашивается при рендере, не в computed: объект слотов не реактивный, а слот,
// данный по условию, появляется и пропадает с рендером родителя
const hasAction = () => has('action');
const hasPrefix = () => has('prefix');
const hasSuffix = () => has('suffix');
const hasDescription = computed(() => Boolean(props.description || has('description')));

function onHitClick(event: MouseEvent) {
    if (props.disabled || !props.clickable) {
        return;
    }
    emit('click', event);
}
</script>

<template>
    <li
        class="tao-list-item"
        :class="[
            sizeClass(size),
            tone ? toneClass(tone) : undefined,
            {
                'tao-list-item--toned': Boolean(tone),
                'tao-list-item--selected': selected,
                'tao-list-item--disabled': disabled,
                'tao-list-item--active': active,
                'tao-list-item--clickable': clickable,
                'tao-list-item--has-action': hasAction(),
                'tao-list-item--action-always': actionAlways,
                'tao-list-item--wrap': wrap,
            },
        ]"
        :aria-current="!clickable && selected ? 'true' : undefined"
        :aria-disabled="disabled || undefined"
    >
        <component
            :is="clickable ? 'button' : 'div'"
            class="tao-list-item__hit"
            :type="clickable ? 'button' : undefined"
            :disabled="clickable ? disabled : undefined"
            :aria-current="clickable && selected ? 'true' : undefined"
            @click="onHitClick"
        >
            <span v-if="hasPrefix()" class="tao-list-item__prefix">
                <slot name="prefix" />
            </span>
            <span class="tao-list-item__text">
                <span class="tao-list-item__title">
                    <slot>{{ title }}</slot>
                </span>
                <span v-if="hasDescription" class="tao-list-item__description">
                    <slot name="description">{{ description }}</slot>
                </span>
            </span>
            <span v-if="hasSuffix()" class="tao-list-item__suffix">
                <slot name="suffix" />
            </span>
        </component>
        <div
            v-if="hasAction()"
            class="tao-list-item__action"
            @click.stop
            @keydown.stop
        >
            <slot name="action" />
        </div>
    </li>
</template>

<style scoped>
.tao-list-item {
    display: flex;
    align-items: center;
    gap: var(--tao-space-1);
    min-width: 0;
    min-height: var(--tao-control-height);
    padding: 0 var(--tao-space-2) 0 var(--tao-control-padding-x);
    color: var(--tao-color-text);
    transition: background var(--tao-duration-fast) var(--tao-ease-base);
}


.tao-list-item:hover:not(.tao-list-item--disabled),
.tao-list-item--active:not(.tao-list-item--disabled) {
    background: var(--tao-color-hover);
}

.tao-list-item--selected {
    background: var(--tao-color-accent-subtle);
}

.tao-list-item--selected:hover:not(.tao-list-item--disabled),
.tao-list-item--selected.tao-list-item--active:not(.tao-list-item--disabled) {
    background: var(--tao-color-accent-subtle-hover);
}

.tao-list-item--disabled {
    opacity: 0.5;
}

.tao-list-item__hit {
    display: flex;
    align-items: center;
    gap: var(--tao-space-2);
    flex: 1 1 auto;
    min-width: 0;
    margin: 0;
    padding: var(--tao-control-padding-y) 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
}

button.tao-list-item__hit {
    cursor: pointer;
}

button.tao-list-item__hit:disabled {
    cursor: not-allowed;
}

button.tao-list-item__hit:focus-visible {
    outline: 2px solid var(--tao-color-accent);
    outline-offset: -2px;
}

/* the ring goes round the whole row, as its highlight does: on the button it stood inside the row's padding, off the
   edges / рамка обходит всю строку, как её подсветка: на кнопке она стояла внутри отступов строки, не по краям */
@supports selector(:has(*)) {
    button.tao-list-item__hit:focus-visible {
        outline: none;
    }

    .tao-list-item:has(> button.tao-list-item__hit:focus-visible) {
        outline: 2px solid var(--tao-color-accent);
        outline-offset: -2px;
    }
}

.tao-list-item__prefix {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--tao-color-text-muted);
}

.tao-list-item__prefix :deep(.tao-avatar) {
    display: block;
}

.tao-list-item__text {
    display: flex;
    flex-direction: column;
    gap: 1px;
    flex: 1 1 auto;
    min-width: 0;
}

.tao-list-item__title {
    min-width: 0;
    overflow: hidden;
    font-size: var(--tao-control-font-size);
    /* fits the row height with control padding / влезает в высоту строки с отступами контрола */
    line-height: 1.25;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.tao-list-item--selected .tao-list-item__title {
    color: var(--tao-color-accent-text);
}

/* a status colour survives the selection / цвет статуса переживает выбор */
.tao-list-item--toned .tao-list-item__title,
.tao-list-item--toned.tao-list-item--selected .tao-list-item__title {
    color: var(--tao-tone-text);
}

.tao-list-item--clickable .tao-list-item__title {
    user-select: none;
}

.tao-list-item__description {
    min-width: 0;
    overflow: hidden;
    color: var(--tao-color-text-muted);
    font-size: var(--tao-font-size-xs);
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* a whole sentence: the lines wrap, a long word too, and the marks keep to the first line / целая фраза: строки
   переносятся, длинное слово тоже, а метки держатся первой строки */
.tao-list-item--wrap,
.tao-list-item--wrap .tao-list-item__hit {
    align-items: flex-start;
}

.tao-list-item--wrap .tao-list-item__title,
.tao-list-item--wrap .tao-list-item__description {
    overflow: visible;
    white-space: normal;
    overflow-wrap: anywhere;
}

.tao-list-item--wrap .tao-list-item__action {
    padding-top: var(--tao-control-padding-y);
}

.tao-list-item__suffix {
    flex-shrink: 0;
    color: var(--tao-color-text-muted);
    font-size: var(--tao-font-size-xs);
    white-space: nowrap;
}

.tao-list-item__action {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
}

@media (hover: hover) {
    .tao-list-item--has-action:not(.tao-list-item--action-always) .tao-list-item__action {
        opacity: 0;
    }

    .tao-list-item--has-action:not(.tao-list-item--action-always):hover .tao-list-item__action,
    .tao-list-item--has-action:not(.tao-list-item--action-always):focus-within .tao-list-item__action {
        opacity: 1;
    }
}
</style>
