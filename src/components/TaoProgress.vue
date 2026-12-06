<script lang="ts" setup>
import { computed, useSlots } from 'vue';
import { slotHas } from '../slots';
import { WAVY_RING_BOX, WAVY_RING_WAVES, flatRingPath, progressWaveAmplitude, wavyRingPath } from '../wavyRing';

defineOptions({ name: 'TaoProgress' });

const props = withDefaults(
    defineProps<{
        /** The width of the bar in px (the bar only). / Ширина полосы в px (только у полосы). */
        minWidth?: number;
        maxWidth?: number;
        progress?: number;
        /** The thickness of the bar in px (the bar only). / Толщина полосы в px (только у полосы). */
        height?: number;
        /**
         * `true` / `top` — по центру над полосой (у кольца — в его середине), `right` — справа. Если есть `#right`, процент справа в скобках. `false` — скрыть.
         * `true` / `top`: centred above the bar (in the middle of a ring), `right`: on the right. With `#right` it is in brackets. `false` hides it.
         */
        showPercentage?: boolean | 'top' | 'right';
        /** The bar: a smooth fill and a shimmer. The ring: a smooth fill and the wave runs. / Полоса: плавное заполнение и блик. Кольцо: плавное заполнение, и волна бежит. */
        animated?: boolean;
        /** `bar` (the line, as it always was) or `ring` (a circle that fills from the top, clockwise). / `bar` (полоса, как было) или `ring` (круг, заполняется сверху по часовой). */
        shape?: 'bar' | 'ring';
        /**
         * The ring only, for now: the filled arc is a wave running along it over a flat track, as on Android; calm near 0 and near 100.
         * Пока только у кольца: заполненная дуга — волна, бегущая по ровному треку, как на Android; у 0 и у 100 спокойная.
         */
        wavy?: boolean;
        /** The side of the ring in px (the ring only). / Сторона кольца в px (только у кольца). */
        size?: number;
    }>(),
    {
        minWidth: undefined,
        maxWidth: undefined,
        progress: 0,
        height: 8,
        showPercentage: true,
        animated: true,
        shape: 'bar',
        wavy: false,
        size: 48,
    },
);

const slots = useSlots();
// a slot counts when it draws something, not when it merely exists (see src/slots.ts)
const has = (name: string) => slotHas(slots, name);
const minW = computed(() => props.minWidth ?? 200);
const maxW = computed(() => props.maxWidth ?? 400);
const percentPlace = computed((): 'top' | 'right' | null => {
    if (!props.showPercentage) {
        return null;
    }
    return props.showPercentage === 'right' ? 'right' : 'top';
});
const showOverPercent = computed(() => percentPlace.value === 'top');
const showEndPercent = computed(() => percentPlace.value === 'right');
// asked at render time, not in a computed: the object of slots is not reactive, and a slot given under a condition comes
// and goes with the render of the parent / спрашивается при рендере, не в computed: объект слотов не реактивный, а слот,
// данный по условию, появляется и пропадает с рендером родителя
const endPercentLabel = () =>
    has('right') ? `(${props.progress}%)` : `${props.progress}%`;
// The root is the progressbar, so an `aria-label` you give the component lands on the element that has the role (no comment before the root in the template: it would make the component a fragment).
// Корень — progressbar, поэтому `aria-label`, который вы дали компоненту, попадает на элемент с ролью (комментария перед корнем в шаблоне нет: он сделал бы компонент фрагментом).
// What a screen reader says: the share, kept inside 0..100 / что читает скринридер: доля, зажатая в 0..100
const valueNow = computed(() => Math.min(100, Math.max(0, Number.isFinite(props.progress) ? props.progress : 0)));

// ---------- the ring / кольцо ----------
const isRing = computed(() => props.shape === 'ring');
const ringBox = `0 0 ${WAVY_RING_BOX} ${WAVY_RING_BOX}`;
const ringTrack = flatRingPath();
/**
 * The arc: the wavy path, or the same path with no wave (the same commands, so a browser that animates `d` eases the wave in and out).
 * Дуга: волнистый путь или тот же путь без волны (те же команды, поэтому браузер, который анимирует `d`, плавно включает и гасит волну).
 */
const ringArc = computed(() => wavyRingPath({ amplitude: props.wavy ? progressWaveAmplitude(valueNow.value) : 0 }));
const ringStyle = computed(() => ({
    '--_ring': `${props.size > 0 ? props.size : 48}px`,
    '--tao-progress-value': valueNow.value,
    '--_crest-deg': `${360 / WAVY_RING_WAVES}deg`,
    '--_crest-len': 100 / WAVY_RING_WAVES,
}));
</script>

<template>
    <div
        class="tao-progress"
        :class="{ 'tao-progress--ring': isRing }"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="valueNow"
    >
        <div
            class="tao-progress__container"
            :class="{ 'tao-progress__container--over': showOverPercent && !isRing }"
            :style="isRing ? undefined : { minWidth: `${minW}px`, maxWidth: `${maxW}px` }"
        >
            <div v-if="has('left')" class="tao-progress__side">
                <slot name="left" />
            </div>

            <div v-if="isRing" class="tao-progress__ring" :class="{ 'tao-progress__ring--animated': animated, 'tao-progress__ring--wavy': wavy }" :style="ringStyle">
                <svg class="tao-progress__ring-svg" :viewBox="ringBox" fill="none" aria-hidden="true">
                    <path class="tao-progress__ring-track" :d="ringTrack" pathLength="100" />
                    <path class="tao-progress__ring-arc" :d="ringArc" :style="{ d: `path('${ringArc}')` }" pathLength="100" />
                </svg>
                <span v-if="showOverPercent" class="tao-progress__ring-percentage">{{ Math.round(valueNow) }}%</span>
            </div>

            <div v-else class="tao-progress__main">
                <span v-if="showOverPercent" class="tao-progress__percentage">{{ progress }}%</span>
                <div class="tao-progress__track" :style="{ height: `${height}px` }">
                    <div
                        class="tao-progress__fill"
                        :class="{ 'tao-progress__fill--animated': animated }"
                        :style="{ width: `${progress}%` }"
                    ></div>
                </div>
            </div>

            <div v-if="has('right') || showEndPercent" class="tao-progress__side">
                <slot name="right" />
                <span v-if="showEndPercent" class="tao-progress__percentage">{{ endPercentLabel() }}</span>
            </div>
        </div>
    </div>
</template>

<style scoped>
.tao-progress {
    width: 100%;
}

.tao-progress__container {
    display: flex;
    align-items: center;
    gap: var(--tao-space-3);
    width: 100%;
}

.tao-progress__container--over {
    align-items: flex-end;
}

.tao-progress__main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--tao-space-1);
}

.tao-progress__track {
    width: 100%;
    border: 1px solid var(--tao-color-border);
    border-radius: var(--tao-radius-sm);
    background-color: var(--tao-color-surface-sunken);
    overflow: hidden;
    position: relative;
}

.tao-progress__fill {
    height: 100%;
    border-radius: var(--tao-radius-sm);
    transition: width var(--tao-duration-slow) var(--tao-ease-base);
    background: var(--tao-color-accent);
}

.tao-progress__side {
    display: inline-flex;
    flex-shrink: 0;
    align-items: baseline;
    gap: var(--tao-space-1);
    font-size: var(--tao-font-size-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    white-space: nowrap;
    color: var(--tao-color-text-muted);
}

.tao-progress__percentage {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    font-size: var(--tao-font-size-xs);
    line-height: 1;
    color: var(--tao-color-text-muted);
}

.tao-progress__main > .tao-progress__percentage {
    width: 100%;
    text-align: center;
}

.tao-progress__fill--animated {
    background: linear-gradient(
        90deg,
        var(--tao-color-accent) 0%,
        var(--tao-color-accent-hover) 50%,
        var(--tao-color-accent) 100%
    );
    background-size: 200% 100%;
    animation: tao-progress-shimmer 2s infinite;
}

@keyframes tao-progress-shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
}

/*
 * ---------- ring: a circle that fills from the top, clockwise ----------
 * Two paths in a 48 × 48 box, both 100 long (`pathLength`), so the value is the length of the dash: the arc (wavy or plain) and the
 * flat track, which is the rest of the circle a gap away from both ends of the arc. `--tao-progress-value` is a registered number, so
 * a new value fills the ring smoothly. The wave runs as in `TaoLoader wavy`: the wavy path turns by one crest per cycle (it looks the
 * same) and the dash goes back along it by as much, so the arc stands and only the wave moves.
 * ---------- кольцо: круг, заполняется сверху по часовой ----------
 * Два пути в поле 48 × 48, оба длиной 100 (`pathLength`), поэтому значение — длина штриха: дуга (волнистая или ровная) и ровный трек —
 * остаток круга в зазоре от обоих концов дуги. `--tao-progress-value` — зарегистрированное число, поэтому новое значение заполняет
 * кольцо плавно. Волна бежит как у `TaoLoader wavy`: волнистый путь поворачивается на гребень за цикл (выглядит так же), а штрих
 * идёт по нему назад на столько же, поэтому дуга стоит, а бежит только волна.
 */
@property --tao-progress-value {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
}

@property --tao-progress-wave {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
}

.tao-progress--ring {
    display: inline-block;
    width: auto;
    vertical-align: middle;
}

.tao-progress__ring {
    position: relative;
    flex-shrink: 0;
    width: var(--_ring);
    height: var(--_ring);
}

.tao-progress__ring--animated {
    transition: --tao-progress-value var(--tao-duration-slow) var(--tao-ease-base);
}

.tao-progress__ring--animated.tao-progress__ring--wavy {
    animation: tao-progress-wave 1s linear infinite;
}

.tao-progress__ring-svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
}

.tao-progress__ring-svg path {
    /* the gap: 7 of 100 (what the two round caps eat, and a little air), none while nothing is filled, so an empty ring is whole / зазор: 7 из 100, пока ничего не заполнено — нет, и пустое кольцо целое */
    --_gap: calc(7 * clamp(0, var(--tao-progress-value), 1));
    --_rest: calc(100 - var(--tao-progress-value) - 2 * var(--_gap));
    stroke-width: 4;
    stroke-linecap: round;
    stroke-linejoin: round;
}

.tao-progress__ring-track {
    /* a pale shade of the fill, as on Android (and as the track of `TaoLoader`) / бледный оттенок заливки, как на Android (и как трек `TaoLoader`) */
    stroke: color-mix(in srgb, var(--tao-color-accent) 20%, transparent);
    stroke-dasharray: max(0.01, var(--_rest)) calc(100 - max(0.01, var(--_rest)));
    stroke-dashoffset: calc(-1 * (var(--tao-progress-value) + var(--_gap)));
    /* a track that has no room left is not drawn (a round cap would draw a dot) / трек, которому не осталось места, не рисуется (круглый кончик нарисовал бы точку) */
    opacity: clamp(0, calc(var(--_rest) * 2), 1);
}

.tao-progress__ring-arc {
    stroke: var(--tao-color-accent);
    stroke-dasharray: var(--tao-progress-value) calc(100 - var(--tao-progress-value));
    stroke-dashoffset: calc(var(--tao-progress-wave) * var(--_crest-len));
    transform-origin: 24px 24px;
    transform: rotate(calc(var(--tao-progress-wave) * var(--_crest-deg)));
    /* nothing filled: no dot at the top / ничего не заполнено: нет точки сверху */
    opacity: clamp(0, calc(var(--tao-progress-value) * 4), 1);
    transition: d var(--tao-duration-slow) var(--tao-ease-base);
}

.tao-progress__ring-percentage {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: calc(var(--_ring) * 0.22);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    color: var(--tao-color-text-muted);
}

/* one crest passed per cycle: the picture is the same at the end as at the start / за цикл проходит один гребень: в конце картинка та же, что в начале */
@keyframes tao-progress-wave {
    to { --tao-progress-wave: 1; }
}

/* reduced motion: no shimmer on the bar, the wave of the ring stands / уменьшенное движение: без блика на полосе, волна кольца стоит */
@media (prefers-reduced-motion: reduce) {
    .tao-progress__fill--animated {
        animation: none;
    }

    .tao-progress__ring--animated.tao-progress__ring--wavy {
        animation: none;
    }
}
</style>
