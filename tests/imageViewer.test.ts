import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import TaoImage from '../src/components/TaoImage.vue';
import TaoImageViewer from '../src/components/TaoImageViewer.vue';
import { localeRu, setTaoLocale, localeEn } from '../src/locale';

// 6.16.0: TaoImageViewer, one picture over the whole page, and TaoImage `zoomable`, which opens it on a click.
// 6.16.0: TaoImageViewer, одна картинка поверх всей страницы, и TaoImage `zoomable`, который открывает её по клику.

const wrappers: VueWrapper[] = [];
afterEach(() => {
    wrappers.splice(0).forEach((w) => w.unmount());
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    setTaoLocale(localeEn);
});

const flush = async () => {
    await nextTick();
    await nextTick();
};
const $ = <T extends Element = HTMLElement>(selector: string) => document.body.querySelector<T>(selector);

async function viewer(props: Record<string, unknown> = {}) {
    const w = mount(TaoImageViewer as never, { props: { modelValue: true, src: 'big.png', alt: 'Tarven', ...props } as never, attachTo: document.body });
    wrappers.push(w as VueWrapper);
    await flush();
    return w as VueWrapper;
}

/** The picture says it is larger than its fitted box, as a big portrait does. / Картинка больше вписанного размера, как большой портрет. */
async function loadLarge() {
    const img = $<HTMLImageElement>('.tao-image-viewer__img')!;
    Object.defineProperty(img, 'naturalWidth', { value: 2400, configurable: true });
    Object.defineProperty(img, 'naturalHeight', { value: 3200, configurable: true });
    img.dispatchEvent(new Event('load'));
    await flush();
    return img;
}

function press(target: Element, x = 10, y = 10, move?: [number, number]) {
    const at = (type: string, cx: number, cy: number) =>
        target.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: cx, clientY: cy, button: 0 }), { pointerId: 1 }));
    at('pointerdown', x, y);
    if (move) at('pointermove', move[0], move[1]);
    at('pointerup', move?.[0] ?? x, move?.[1] ?? y);
}

describe('TaoImageViewer', () => {
    it('is a modal dialog named by the caption or the alt, with the picture, the caption and the focus on the cross', async () => {
        await viewer({ caption: 'Tarven at forty' });
        const dialog = $('[role="dialog"]')!;
        expect(dialog.getAttribute('aria-modal')).toBe('true');
        expect(dialog.getAttribute('aria-label')).toBe('Tarven at forty');
        expect($<HTMLImageElement>('.tao-image-viewer__img')!.getAttribute('src')).toBe('big.png');
        expect($('.tao-image-viewer__caption')!.textContent).toBe('Tarven at forty');
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
        expect(document.body.style.overflow).toBe('hidden');
    });

    it('closes on Escape, on the cross and on a click on the ground, saying why; not on a click on the picture', async () => {
        const w = await viewer();
        press(await loadLarge().then(() => $('.tao-image-viewer__img')!));
        expect(w.emitted('close')).toBeUndefined();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(w.emitted('close')).toEqual([['escape']]);
        expect(w.emitted('update:modelValue')).toEqual([[false]]);

        const b = await viewer();
        $<HTMLButtonElement>('.tao-image-viewer__button[aria-label="Close"]')!.click();
        expect(b.emitted('close')).toEqual([['button']]);

        const c = await viewer();
        press($('.tao-image-viewer__stage')!);
        expect(c.emitted('close')).toEqual([['outside']]);
    });

    it('a dragged press on the ground does not close it', async () => {
        const w = await viewer();
        press($('.tao-image-viewer__stage')!, 10, 10, [60, 40]);
        expect(w.emitted('close')).toBeUndefined();
    });

    it('a picture larger than the screen opens to its real size on a click and fits back on the next; the button says which', async () => {
        await viewer();
        expect($('.tao-image-viewer__button[aria-pressed]')).toBeNull();
        const img = await loadLarge();
        const root = $('.tao-image-viewer')!;
        expect(root.classList).toContain('tao-image-viewer--larger');
        const zoom = $<HTMLButtonElement>('.tao-image-viewer__button[aria-pressed]')!;
        expect(zoom.getAttribute('aria-label')).toBe('Actual size');

        press(img);
        await flush();
        expect(root.classList).toContain('tao-image-viewer--actual');
        expect(zoom.getAttribute('aria-pressed')).toBe('true');
        expect(zoom.getAttribute('aria-label')).toBe('Fit to screen');

        zoom.click();
        await flush();
        expect(root.classList).not.toContain('tao-image-viewer--actual');
    });

    it('a picture that fits has nothing to zoom: no button, a click on it does nothing', async () => {
        const w = await viewer();
        const img = $<HTMLImageElement>('.tao-image-viewer__img')!;
        img.dispatchEvent(new Event('load'));
        await flush();
        press(img);
        await flush();
        expect($('.tao-image-viewer--actual')).toBeNull();
        expect($('.tao-image-viewer__button[aria-pressed]')).toBeNull();
        expect(w.emitted('close')).toBeUndefined();
    });

    it('opens fitted again', async () => {
        const w = await viewer();
        press(await loadLarge());
        await flush();
        await w.setProps({ modelValue: false });
        await w.setProps({ modelValue: true });
        await flush();
        expect($('.tao-image-viewer--actual')).toBeNull();
    });

    it('speaks the language of the locale', async () => {
        setTaoLocale(localeRu);
        await viewer();
        expect($('.tao-image-viewer__button')!.getAttribute('aria-label')).toBe('Закрыть');
    });
});

describe('TaoImage zoomable', () => {
    async function image(props: Record<string, unknown>) {
        const w = mount(TaoImage as never, { props: { src: 'big.png', alt: 'Tarven', ...props } as never, attachTo: document.body });
        wrappers.push(w as VueWrapper);
        if (w.find('img').exists()) w.find('img').element.dispatchEvent(new Event('load'));
        await flush();
        return w as VueWrapper;
    }

    it('a loaded picture is a button that opens the viewer', async () => {
        await image({ zoomable: true });
        const open = $<HTMLButtonElement>('.tao-image__open')!;
        expect(open.getAttribute('aria-label')).toBe('Open the image: Tarven');
        expect($('[role="dialog"]')).toBeNull();
        open.click();
        await flush();
        expect($<HTMLImageElement>('.tao-image-viewer__img')!.getAttribute('src')).toBe('big.png');
    });

    it('without zoomable, or with nothing to show, there is no button', async () => {
        await image({});
        expect($('.tao-image__open')).toBeNull();
        await image({ zoomable: true, src: '' });
        expect($('.tao-image__open')).toBeNull();
    });
});
