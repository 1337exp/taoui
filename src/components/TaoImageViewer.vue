<script lang="ts" setup>
import type { TaoCloseReason } from '../menu';
import TaoIcon from './TaoIcon.vue';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { trapTab } from '../focusTrap';
import { useLayer } from '../layers';
import { useLocaleText } from '../locale';

/**
 * One picture over the whole page, on a dark ground: fitted to the screen, never stretched over its own size. A picture
 * larger than the screen opens to its real size on a click (the point under the pointer stays under it) and is dragged
 * about; a second click fits it back. Escape, the cross or a click on the ground closes it.
 * Одна картинка поверх всей страницы на тёмном фоне: вписана в экран и не растянута больше своего размера. Картинка
 * больше экрана по клику открывается в настоящем размере (точка под указателем остаётся под ним), её можно таскать;
 * второй клик вписывает обратно. Закрывают Escape, крестик и клик по фону.
 */
defineOptions({ name: 'TaoImageViewer' });

// shown or not: the parent keeps it (`v-model`); closing sets it and says `close`
// показан или нет: его держит родитель (`v-model`); закрытие меняет его и говорит `close`
const open = defineModel<boolean>({ required: true });

interface Props {
    src: string;
    /** The alternative text; also the name of the dialog when there is no caption. / Альтернативный текст; и имя диалога, если подписи нет. */
    alt?: string;
    /** A line under the picture, seen by everyone. / Строка под картинкой, видна всем. */
    caption?: string;
    pixelated?: boolean;
    closeLabel?: string;
    zoomInLabel?: string;
    zoomOutLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
    alt: '',
    caption: '',
    pixelated: false,
});
const l10n = useLocaleText(props, 'imageViewer');

const emit = defineEmits<{ close: [reason: TaoCloseReason] }>();

const rootRef = ref<HTMLElement | null>(null);
const stageRef = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);
const closeRef = ref<HTMLButtonElement | null>(null);

/** The picture at its real size, not fitted. / Картинка в настоящем размере, не вписана. */
const actual = ref(false);
/** The picture is larger than the screen, so a click has something to show. / Картинка больше экрана, клику есть что показать. */
const larger = ref(false);

function measure() {
    const img = imgRef.value;
    if (!img || actual.value) {
        return;
    }
    larger.value = img.naturalWidth > img.clientWidth + 1 || img.naturalHeight > img.clientHeight + 1;
}

function close(reason: TaoCloseReason) {
    open.value = false;
    emit('close', reason);
}

useLayer(() => open.value, { lockScroll: true, restoreFocus: true, modalRoot: () => rootRef.value, onEscape: () => close('escape') });

watch(
    () => open.value,
    async (isOpen) => {
        actual.value = false;
        if (isOpen) {
            await nextTick();
            closeRef.value?.focus();
        }
    },
    { immediate: true },
);
watch(() => props.src, () => {
    actual.value = false;
    larger.value = false;
});

if (typeof window !== 'undefined') {
    window.addEventListener('resize', measure);
    onBeforeUnmount(() => window.removeEventListener('resize', measure));
}

/**
 * Fits the picture, or shows it at its real size with the point (x, y) of the screen kept where it is.
 * Вписывает картинку или показывает в настоящем размере, оставляя точку (x, y) экрана на месте.
 */
async function toggle(x?: number, y?: number) {
    const img = imgRef.value;
    const stage = stageRef.value;
    if (!img || !stage || (!actual.value && !larger.value)) {
        return;
    }
    if (actual.value) {
        actual.value = false;
        return;
    }
    const box = img.getBoundingClientRect();
    const px = x ?? box.left + box.width / 2;
    const py = y ?? box.top + box.height / 2;
    // a picture not laid out yet (no size) keeps its middle / картинка без размера (ещё не разложена) держит середину
    const fx = box.width ? Math.min(1, Math.max(0, (px - box.left) / box.width)) : 0.5;
    const fy = box.height ? Math.min(1, Math.max(0, (py - box.top) / box.height)) : 0.5;
    actual.value = true;
    await nextTick();
    const now = img.getBoundingClientRect();
    stage.scrollLeft += now.left + fx * now.width - px;
    stage.scrollTop += now.top + fy * now.height - py;
}

// a drag moves a picture at its real size; a press that did not move is a click
// перетаскивание двигает картинку в настоящем размере; нажатие без движения — клик
let press: { x: number; y: number; left: number; top: number; id: number; moved: boolean } | null = null;

function onPointerDown(event: PointerEvent) {
    const stage = stageRef.value;
    if (event.button !== 0 || !stage) {
        return;
    }
    press = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop, id: event.pointerId, moved: false };
}

function onPointerMove(event: PointerEvent) {
    const stage = stageRef.value;
    if (!press || !stage || event.pointerId !== press.id) {
        return;
    }
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!press.moved && Math.hypot(dx, dy) < 4) {
        return;
    }
    press.moved = true;
    if (actual.value) {
        stage.scrollLeft = press.left - dx;
        stage.scrollTop = press.top - dy;
    }
}

function onPointerUp(event: PointerEvent) {
    const was = press;
    press = null;
    if (!was || was.moved || event.pointerId !== was.id) {
        return;
    }
    const onPicture = event.target === imgRef.value;
    if (onPicture && (larger.value || actual.value)) {
        void toggle(event.clientX, event.clientY);
    } else if (!onPicture && !(event.target as HTMLElement | null)?.closest?.('.tao-image-viewer__bar')) {
        close('outside');
    }
}

function onPointerCancel() {
    press = null;
}

function onKeydown(event: KeyboardEvent) {
    if (rootRef.value) {
        trapTab(event, rootRef.value);
    }
}

const zoomLabel = computed(() => (actual.value ? l10n.value.zoomOutLabel : l10n.value.zoomInLabel));
</script>

<template>
    <Teleport to="body">
        <Transition name="tao-image-viewer-fade">
            <div
                v-if="open"
                ref="rootRef"
                class="tao-image-viewer"
                :class="{ 'tao-image-viewer--actual': actual, 'tao-image-viewer--larger': larger }"
                role="dialog"
                aria-modal="true"
                :aria-label="caption || alt || undefined"
                @keydown="onKeydown"
            >
                <div
                    ref="stageRef"
                    class="tao-image-viewer__stage"
                    @pointerdown="onPointerDown"
                    @pointermove="onPointerMove"
                    @pointerup="onPointerUp"
                    @pointercancel="onPointerCancel"
                >
                    <div class="tao-image-viewer__frame">
                        <img
                            ref="imgRef"
                            class="tao-image-viewer__img"
                            :class="{ 'tao-image-viewer__img--pixelated': pixelated }"
                            :src="src"
                            :alt="alt"
                            draggable="false"
                            @load="measure"
                        />
                    </div>
                </div>
                <div class="tao-image-viewer__bar">
                    <button
                        v-if="larger || actual"
                        type="button"
                        class="tao-image-viewer__button"
                        :aria-label="zoomLabel"
                        :title="zoomLabel"
                        :aria-pressed="actual"
                        @click="toggle()"
                    >
                        <TaoIcon :name="actual ? 'tao-minus' : 'tao-plus'" />
                    </button>
                    <button
                        ref="closeRef"
                        type="button"
                        class="tao-image-viewer__button"
                        :aria-label="l10n.closeLabel"
                        :title="l10n.closeLabel"
                        @click="close('button')"
                    >
                        <TaoIcon name="tao-close" />
                    </button>
                </div>
                <p v-if="caption" class="tao-image-viewer__caption">{{ caption }}</p>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
/* the ground is dark in both themes: a picture is seen best on it, as in a photo viewer
   фон тёмный в обеих темах: на нём картинку видно лучше всего, как в просмотрщике фото */
.tao-image-viewer {
    position: fixed;
    inset: 0;
    z-index: var(--tao-z-modal);
    background: var(--tao-image-viewer-bg, rgb(0 0 0 / 0.88));
    /* light in both themes, as the ground is dark / светлый в обеих темах, ведь фон тёмный */
    color: var(--tao-color-on-neutral);
}

.tao-image-viewer:focus {
    outline: none;
}

.tao-image-viewer__stage {
    position: absolute;
    inset: 0;
    overflow: hidden;
    /* the wheel at the end does not go on to scroll the page behind / колесо в конце не листает страницу за окном */
    overscroll-behavior: contain;
    touch-action: none;
}

.tao-image-viewer--actual .tao-image-viewer__stage {
    overflow: auto;
    cursor: grab;
}

.tao-image-viewer--actual .tao-image-viewer__stage:active {
    cursor: grabbing;
}

/* the frame is at least the screen, so a small picture stands in the middle and a large one starts at its edge
   рамка не меньше экрана: маленькая картинка стоит посередине, большая начинается от края */
.tao-image-viewer__frame {
    box-sizing: border-box;
    display: grid;
    /* one cell of the frame's own size: the picture's max-width and max-height of 100% are measured by it (an auto row
       grows with the picture and fits nothing) / одна ячейка размером с рамку: от неё считаются max-width и max-height
       100% картинки (ряд auto растёт вместе с картинкой и ничего не вписывает) */
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    place-items: center;
    width: 100%;
    height: 100%;
    /* above and below, room for the buttons and the caption / сверху и снизу место для кнопок и подписи */
    padding: calc(var(--tao-space-4) + var(--tao-space-10) + var(--tao-space-2)) var(--tao-space-5);
}

.tao-image-viewer--actual .tao-image-viewer__frame {
    grid-template: auto / auto;
    width: max-content;
    height: max-content;
    min-width: 100%;
    min-height: 100%;
    padding: var(--tao-space-5);
}

.tao-image-viewer__img {
    display: block;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    user-select: none;
    box-shadow: var(--tao-shadow-overlay);
}

.tao-image-viewer--larger .tao-image-viewer__img {
    cursor: zoom-in;
}

.tao-image-viewer--actual .tao-image-viewer__img {
    max-width: none;
    max-height: none;
    cursor: inherit;
}

.tao-image-viewer__img--pixelated {
    image-rendering: pixelated;
}

.tao-image-viewer__bar {
    position: absolute;
    top: calc(var(--tao-space-4) + env(safe-area-inset-top, 0px));
    right: calc(var(--tao-space-4) + env(safe-area-inset-right, 0px));
    display: flex;
    gap: var(--tao-space-2);
}

/* round buttons on their own dark disc, so they stay seen over a light picture
   круглые кнопки на своём тёмном круге: видны и поверх светлой картинки */
.tao-image-viewer__button {
    display: inline-grid;
    place-items: center;
    width: var(--tao-space-10);
    height: var(--tao-space-10);
    padding: 0;
    border: none;
    border-radius: 50%;
    background: rgb(0 0 0 / 0.5);
    color: inherit;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
}

.tao-image-viewer__button:hover {
    background: rgb(0 0 0 / 0.75);
}

.tao-image-viewer__button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
}

.tao-image-viewer__caption {
    position: absolute;
    left: 50%;
    bottom: calc(var(--tao-space-4) + env(safe-area-inset-bottom, 0px));
    transform: translateX(-50%);
    max-width: min(60ch, calc(100% - 2 * var(--tao-space-5)));
    margin: 0;
    padding: var(--tao-space-1) var(--tao-space-3);
    border-radius: var(--tao-radius-control);
    background: rgb(0 0 0 / 0.5);
    font-family: var(--tao-font-family);
    font-size: var(--tao-font-size-sm);
    text-align: center;
    pointer-events: none;
}

.tao-image-viewer-fade-enter-active,
.tao-image-viewer-fade-leave-active {
    transition: opacity var(--tao-duration-base) var(--tao-ease-base);
}

.tao-image-viewer-fade-enter-from,
.tao-image-viewer-fade-leave-to {
    opacity: 0;
}

/* reduced motion: the viewer appears and goes at once / уменьшенное движение: просмотр появляется и уходит сразу */
@media (prefers-reduced-motion: reduce) {
    .tao-image-viewer-fade-enter-active,
    .tao-image-viewer-fade-leave-active {
        transition: none;
    }
}
</style>
