<script lang="ts" setup>
import { computed, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue';
import TaoToastItem from './TaoToastItem.vue';
import { claimToastViewport, isToastViewportOwner, releaseToastViewport, toastsByPosition, TOAST_POSITIONS } from '../toast/store';
import type { TaoToastPosition } from '../toast/types';

defineOptions({ name: 'TaoToastViewport' });

// one viewport draws the toasts; a second one in the tree draws nothing (otherwise each toast is on the screen twice)
// тосты рисует один viewport; второй в дереве ничего не рисует (иначе каждый тост на экране дважды)
const me = Symbol('tao-toast-viewport');
// the owner is reactive: a viewport that waits starts to draw the moment the one before it goes (a route, a v-if, a KeepAlive)
// владелец реактивен: ждущий viewport начинает рисовать, как только уходит тот, что был перед ним (маршрут, v-if, KeepAlive)
claimToastViewport(me);
// a host draws only after it is mounted: the server and the first render of the browser both draw nothing, so hydration agrees whatever the
// number of hosts (a host on the server would put its empty shells into the page for the client to find missing)
// хост рисует только после монтирования: сервер и первый рендер браузера не рисуют ничего, так что гидратация сходится при любом числе
// хостов (хост на сервере положил бы в страницу пустые оболочки, которых клиент не найдёт)
const shown = ref(false);
onMounted(() => {
    shown.value = true;
});
const active = computed(() => shown.value && isToastViewportOwner(me));

// a cached (deactivated) viewport draws nothing, so it must not keep the place
// кэшированный (деактивированный) viewport ничего не рисует, поэтому место он не держит
onDeactivated(() => releaseToastViewport(me));
onActivated(() => claimToastViewport(me));
onBeforeUnmount(() => {
    releaseToastViewport(me);
});

function enterName(position: TaoToastPosition) {
    if (position === 'center') {
        return 'tao-toast-center';
    }

    if (position.startsWith('top')) {
        return 'tao-toast-top';
    }

    return 'tao-toast-bottom';
}
</script>

<template>
    <Teleport v-if="active" to="body">
        <div
            v-for="position in TOAST_POSITIONS"
            :key="position"
            class="tao-toast-viewport"
            :class="`tao-toast-viewport--${position}`"
            data-tao-toast-viewport
        >
            <TransitionGroup :name="enterName(position)" tag="div" class="tao-toast-viewport__stack">
                <div v-for="item in toastsByPosition[position]" :key="item.id" class="tao-toast-slot">
                    <div class="tao-toast-slot__inner">
                        <TaoToastItem :toast="item" />
                    </div>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
.tao-toast-viewport {
    position: fixed;
    z-index: var(--tao-z-toast);
    display: flex;
    pointer-events: none;
    padding: var(--tao-space-4);
}

.tao-toast-viewport__stack {
    display: flex;
    flex-direction: column;
    gap: var(--tao-space-2);
    width: 100%;
}

.tao-toast-slot {
    display: grid;
    grid-template-rows: 1fr;
}

.tao-toast-slot__inner {
    min-height: 0;
}

/* clipped only while the row folds away: at rest and on the way in the toast grows a little past its box (the bounce)
   and casts a shadow, a clip would cut both
   обрезка только пока ряд сворачивается: в покое и при появлении тост чуть выходит за свою рамку (отскок) и отбрасывает
   тень, обрезка срезала бы и то и другое */
.tao-toast-top-leave-active .tao-toast-slot__inner,
.tao-toast-bottom-leave-active .tao-toast-slot__inner,
.tao-toast-center-leave-active .tao-toast-slot__inner {
    overflow: hidden;
}

/* The centred viewports span the whole width, so a 100%-wide stack leaves nothing to centre and the toast sticks to
   the left edge: the stack shrinks to its widest toast and `justify-content: center` does the rest.
   Центрированные контейнеры растянуты на всю ширину, и стопка в 100% оставляла бы тосту прижаться к левому краю:
   стопка сжимается до самого широкого тоста, а центрирует `justify-content: center`. */
.tao-toast-viewport--topCenter .tao-toast-viewport__stack,
.tao-toast-viewport--bottomCenter .tao-toast-viewport__stack,
.tao-toast-viewport--center .tao-toast-viewport__stack {
    width: auto;
}

.tao-toast-viewport--topRight {
    top: 0;
    right: 0;
    align-items: flex-end;
}

.tao-toast-viewport--topLeft {
    top: 0;
    left: 0;
    align-items: flex-start;
}

.tao-toast-viewport--topCenter {
    top: 0;
    left: 0;
    right: 0;
    justify-content: center;
}

.tao-toast-viewport--bottomRight {
    right: 0;
    bottom: 0;
    align-items: flex-end;
}

.tao-toast-viewport--bottomRight .tao-toast-viewport__stack,
.tao-toast-viewport--bottomLeft .tao-toast-viewport__stack,
.tao-toast-viewport--bottomCenter .tao-toast-viewport__stack {
    flex-direction: column-reverse;
}

.tao-toast-viewport--bottomLeft {
    left: 0;
    bottom: 0;
    align-items: flex-start;
}

.tao-toast-viewport--bottomCenter {
    bottom: 0;
    left: 0;
    right: 0;
    justify-content: center;
}

.tao-toast-viewport--center {
    inset: 0;
    justify-content: center;
    align-items: center;
}

/* A centred toast on a whole pixel: the area is an even number of pixels wide (and the toast too, see TaoToastItem),
   so the middle never falls on half a pixel; on a half pixel the text snapped sideways when a hover repainted it.
   Centred by the viewport's width, not 100vw, which counts the scrollbar.
   Тост по центру на целом пикселе: область чётной ширины (и тост тоже), поэтому середина не попадает на полпикселя;
   на полупикселе текст перескакивал вбок, когда наведение его перерисовывало. Ширина берётся у окна, а не 100vw,
   который считает и полосу прокрутки. */
@supports (width: round(down, 100%, 2px)) {
    .tao-toast-viewport--topCenter,
    .tao-toast-viewport--bottomCenter {
        right: auto;
        width: round(down, 100%, 2px);
    }

    .tao-toast-viewport--center {
        right: auto;
        bottom: auto;
        width: round(down, 100%, 2px);
        height: round(down, 100%, 2px);
    }
}

/* The fade runs on the toast itself, not on a wrapper: an ancestor below opacity 1 cuts a glass toast off from what
   is behind it (Chrome: a backdrop root), so the blur waited for the fade to end and then popped in at once.
   Its own opacity fades the blur along with it.
   Прозрачность меняется у самого тоста, а не у обёртки: предок с прозрачностью меньше 1 отрезает стеклянный тост от
   того, что за ним (Chrome: backdrop root), и размытие ждало конца появления, а потом включалось разом. Собственная
   прозрачность гасит размытие вместе с ним. */
.tao-toast-top-enter-active :deep(.tao-toast),
.tao-toast-bottom-enter-active :deep(.tao-toast),
.tao-toast-center-enter-active :deep(.tao-toast) {
    animation: tao-toast-bounce-in var(--tao-duration-slow) var(--tao-ease-base);
}

/* Vue reads the length of the transition off the slot itself: an empty animation as long, or it would end the enter
   at once and the toast's own animation would never start
   Vue берёт длительность перехода с самой обёртки: пустая анимация той же длины, иначе он сразу закончил бы
   появление, и анимация тоста не началась бы */
.tao-toast-top-enter-active,
.tao-toast-bottom-enter-active,
.tao-toast-center-enter-active {
    animation: tao-toast-hold var(--tao-duration-slow) linear;
}

@keyframes tao-toast-hold {
    to {
        visibility: visible;
    }
}

.tao-toast-top-leave-active,
.tao-toast-bottom-leave-active,
.tao-toast-center-leave-active {
    pointer-events: none;
    overflow: hidden;
    transition: grid-template-rows var(--tao-duration-slow) var(--tao-ease-base);
}

.tao-toast-top-leave-from,
.tao-toast-bottom-leave-from,
.tao-toast-center-leave-from {
    grid-template-rows: 1fr;
}

.tao-toast-top-leave-to,
.tao-toast-bottom-leave-to,
.tao-toast-center-leave-to {
    grid-template-rows: 0fr;
}

/* a toast that was swiped away has left already (it slid out of sight): the fade would draw it back from the edge to the middle, so only
   the row folds
   смахнутый тост уже ушёл (уехал из виду): затухание тянуло бы его с края обратно к середине, поэтому сворачивается только ряд */
.tao-toast-top-leave-active :deep(.tao-toast:not([data-tao-swiped])),
.tao-toast-center-leave-active :deep(.tao-toast:not([data-tao-swiped])) {
    animation: tao-toast-fade-out-up var(--tao-duration-slow) var(--tao-ease-base) forwards;
}

.tao-toast-bottom-leave-active :deep(.tao-toast:not([data-tao-swiped])) {
    animation: tao-toast-fade-out-down var(--tao-duration-slow) var(--tao-ease-base) forwards;
}

@keyframes tao-toast-bounce-in {
    0% {
        opacity: 0;
        transform: translateY(18px) scale(0.96);
    }
    60% {
        opacity: 1;
        transform: translateY(-4px) scale(1.02);
    }
    100% {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@keyframes tao-toast-fade-out-up {
    to {
        opacity: 0;
        transform: translateY(-8px) scale(0.98);
    }
}

@keyframes tao-toast-fade-out-down {
    to {
        opacity: 0;
        transform: translateY(8px) scale(0.98);
    }
}

/* reduced motion: no bounce, no fold of the row: a toast appears and goes at once (the same setting the toast item reads for its own look) */
/* уменьшенное движение: без отскока и без сворачивания ряда: тост появляется и уходит сразу (ту же настройку читает и сам тост) */
@media (prefers-reduced-motion: reduce) {
    .tao-toast-top-enter-active,
    .tao-toast-bottom-enter-active,
    .tao-toast-center-enter-active,
    .tao-toast-top-enter-active :deep(.tao-toast),
    .tao-toast-bottom-enter-active :deep(.tao-toast),
    .tao-toast-center-enter-active :deep(.tao-toast),
    .tao-toast-top-leave-active :deep(.tao-toast),
    .tao-toast-bottom-leave-active :deep(.tao-toast),
    .tao-toast-center-leave-active :deep(.tao-toast) {
        animation: none;
    }

    .tao-toast-top-leave-active,
    .tao-toast-bottom-leave-active,
    .tao-toast-center-leave-active {
        transition: none;
    }
}
</style>
