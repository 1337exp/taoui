<script lang="ts" setup>
import { computed, useSlots } from 'vue';
import type { TaoSize } from '../size';
import { slotHas } from '../slots';

defineOptions({ name: 'TaoDivider' });

const props = withDefaults(
    defineProps<{
        /**
         * `solid` is a plain line, `dashed` a dashed one, `wavy` a wave, `colored` the accent, `gap` an empty space.
         * `solid` — обычная линия. `dashed` — пунктир. `wavy` — волна. `colored` — акцент. `gap` — пустой отступ.
         */
        variant?: 'solid' | 'dashed' | 'wavy' | 'colored' | 'gap';
        /** Height of `gap`. Spacing, not a control: does not inherit. / Высота `gap`. Отступ, не контрол: не наследуется. */
        size?: TaoSize;
        /** Подпись посередине. Не меняет стиль линии — для этого `variant`. */
        text?: string;
        /** Плавные края линии. У `gap` ничего не делает. */
        fade?: boolean;
    }>(),
    {
        variant: 'solid',
        size: 'medium',
        text: '',
        fade: false,
    },
);

const slots = useSlots();
// a slot counts when it draws something, not when it merely exists (see src/slots.ts)
const has = (name: string) => slotHas(slots, name);
const gapSize = computed(() => props.size);
const hasLabel = computed(() => Boolean(props.text) || has('default'));
</script>

<template>
    <div
        class="tao-divider"
        :class="[
            `tao-divider--${variant}`,
            {
                'tao-divider--labeled': hasLabel,
                'tao-divider--fade': fade && variant !== 'gap',
                [`tao-divider--gap-${gapSize}`]: variant === 'gap',
            },
        ]"
        :role="variant === 'gap' && !hasLabel ? undefined : 'separator'"
        :aria-hidden="variant === 'gap' && !hasLabel ? true : undefined"
    >
        <span
            v-if="variant !== 'gap'"
            class="tao-divider__line"
            :class="{ 'tao-divider__line--start': hasLabel }"
        />
        <span v-if="hasLabel" class="tao-divider__text">
            <slot>{{ text }}</slot>
        </span>
        <span
            v-if="variant !== 'gap' && hasLabel"
            class="tao-divider__line tao-divider__line--end"
        />
    </div>
</template>

<style scoped>
.tao-divider {
    margin: var(--tao-space-5) 0;
}

.tao-divider--labeled {
    display: flex;
    align-items: center;
}

.tao-divider__line {
    box-sizing: content-box;
    display: block;
    height: 0;
    min-width: 0;
}

.tao-divider--labeled .tao-divider__line {
    flex: 1;
}

.tao-divider:not(.tao-divider--labeled) .tao-divider__line {
    width: 100%;
}

.tao-divider__text {
    margin: 0 var(--tao-space-4);
    font-size: var(--tao-font-size-xs);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    color: var(--tao-color-text-muted);
}

.tao-divider--labeled:not(.tao-divider--gap) .tao-divider__text {
    height: 1px;
    display: flex;
    align-items: center;
    overflow: visible;
}

.tao-divider--solid .tao-divider__line,
.tao-divider--dashed .tao-divider__line {
    opacity: 0.2;
}

.tao-divider--solid .tao-divider__line {
    border-top: 1px solid var(--tao-color-text-muted);
}

.tao-divider--dashed .tao-divider__line {
    border-top: 1px dashed var(--tao-color-text-muted);
}

/*
 * The wave is drawn by a pseudo-element, so `fade` (a mask on the line itself) still works over it. The mask repeats a 12 × 6 px tile whose
 * path runs past both sides of its box: the seam between two tiles is then a continuous curve, not two butt-capped ends.
 * Волну рисует псевдоэлемент, поэтому `fade` (маска на самой линии) работает поверх неё. Маска повторяет плитку 12 × 6 px, чей путь
 * выходит за оба края: стык плиток получается непрерывной кривой, а не двумя обрубками.
 */
.tao-divider--wavy .tao-divider__line {
    position: relative;
    height: 6px;
}

.tao-divider--wavy .tao-divider__line::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--tao-color-text-muted);
    opacity: 0.55;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 6'%3E%3Cpath d='M-6 3Q-3 6 0 3T6 3T12 3T18 3' fill='none' stroke='%23000' stroke-width='1'/%3E%3C/svg%3E") repeat-x center / 12px 6px;
}

.tao-divider--colored .tao-divider__line {
    height: 1px;
    background: var(--tao-color-accent);
}

.tao-divider--colored.tao-divider--fade:not(.tao-divider--labeled) .tao-divider__line {
    background: linear-gradient(to right, transparent, var(--tao-color-accent), transparent);
}

.tao-divider--colored.tao-divider--fade.tao-divider--labeled .tao-divider__line--start {
    background: linear-gradient(to right, transparent, var(--tao-color-accent));
}

.tao-divider--colored.tao-divider--fade.tao-divider--labeled .tao-divider__line--end {
    background: linear-gradient(to left, transparent, var(--tao-color-accent));
}

.tao-divider--fade:not(.tao-divider--colored):not(.tao-divider--labeled) .tao-divider__line {
    mask: linear-gradient(90deg, transparent 0%, black 20%, black 80%, transparent 100%);
}

.tao-divider--fade:not(.tao-divider--colored) .tao-divider__line--start {
    mask: linear-gradient(90deg, transparent 0%, black 30%);
}

.tao-divider--fade:not(.tao-divider--colored) .tao-divider__line--end {
    mask: linear-gradient(90deg, black 70%, transparent 100%);
}

.tao-divider--gap {
    margin: 0;
}

.tao-divider--gap:not(.tao-divider--labeled) {
    height: 40px;
}

.tao-divider--gap-small:not(.tao-divider--labeled) {
    height: 20px;
}

.tao-divider--gap-large:not(.tao-divider--labeled),
.tao-divider--gap-big:not(.tao-divider--labeled) {
    height: 60px;
}

.tao-divider--gap.tao-divider--labeled {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
}

.tao-divider--gap-small.tao-divider--labeled {
    min-height: 20px;
}

.tao-divider--gap-large.tao-divider--labeled,
.tao-divider--gap-big.tao-divider--labeled {
    min-height: 60px;
}
</style>
