import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TaoHosts from '../src/components/TaoHosts.vue';
import { toast } from '../src/toast';

// 6.4.0: a toast is swiped away sideways (a finger or a mouse); `swipeToClose: false` keeps it.
// 6.4.0: тост смахивают вбок (пальцем или мышью); `swipeToClose: false` оставляет его.

const hosts: { unmount(): void }[] = [];
// one host per test: a second would draw every toast twice / один host на тест: второй рисовал бы каждый тост дважды
const host = () => {
    if (hosts.length) {
        return hosts[0]!;
    }
    const w = mount(TaoHosts, { attachTo: document.body });
    hosts.push(w);
    return w;
};

afterEach(async () => {
    hosts.splice(0).forEach((w) => {
        try {
            w.unmount();
        } catch {
            // already gone with its toasts
        }
    });
    toast.dismiss();
    toast.defaults({ swipeToClose: true, swipeDirections: undefined });
    await wait(60);
    vi.restoreAllMocks();
    document.body.innerHTML = '';
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const count = () => document.querySelectorAll('.tao-toast').length;
const item = () => document.querySelector('.tao-toast') as HTMLElement;

function pointer(target: Element, type: string, x: number, y = 0, init: Record<string, unknown> = {}) {
    const event = new Event(type, { bubbles: true, cancelable: true }) as Event & Record<string, unknown>;
    const fields = { pointerId: 1, isPrimary: true, pointerType: 'touch', button: 0, clientX: x, clientY: y, timeStamp: 0, ...init };
    for (const [key, value] of Object.entries(fields)) {
        Object.defineProperty(event, key, { value, configurable: true });
    }
    target.dispatchEvent(event);
}

// happy-dom has no layout: the toast is 400 px wide (its height is 0, so up and down the base is the minimum of 120 px)
// в happy-dom нет вёрстки: тост шириной 400 px (высота 0, так что вверх-вниз база равна минимуму 120 px)
// the sideways tests ask for left and right: a centred toast goes up or down by default / боковые тесты просят влево-вправо: тост по центру по умолчанию вверх-вниз
async function shown(options: Record<string, unknown> = {}) {
    host();
    toast({ message: 'Saved', timeout: 0, swipeDirections: ['left', 'right'], ...options });
    await wait(20);
    Object.defineProperty(item(), 'offsetWidth', { value: 400, configurable: true });
    return item();
}

// a swipe of `to` px in 100 ms / смахивание на `to` px за 100 мс
function swipe(el: Element, to: number, up = true, from = el) {
    pointer(from, 'pointerdown', 100, 50, { timeStamp: 0 });
    pointer(from, 'pointermove', 100 + to / 2, 50, { timeStamp: 50 });
    pointer(from, 'pointermove', 100 + to, 50, { timeStamp: 100 });
    if (up) {
        pointer(from, 'pointerup', 100 + to, 50, { timeStamp: 100 });
    }
}

describe('a toast swiped away', () => {
    it('follows the finger, then goes when carried far enough', async () => {
        const closed = vi.fn();
        const el = await shown({ onClosed: closed });
        pointer(el, 'pointerdown', 100, 50);
        pointer(el, 'pointermove', 160, 50, { timeStamp: 400 });
        expect(el.style.transform).toBe('translateX(60px)');
        expect(Number(el.style.opacity)).toBeLessThan(1);
        await wait(10);
        expect(el.classList.contains('tao-toast--swiping')).toBe(true);
        pointer(el, 'pointermove', 340, 50, { timeStamp: 800 });
        pointer(el, 'pointerup', 340, 50, { timeStamp: 800 });
        // it goes out of sight where it went, and is marked so that the viewport's leave does not draw it back to the middle
        expect(el.style.opacity).toBe('0');
        expect(el.hasAttribute('data-tao-swiped')).toBe(true);
        await wait(400);
        expect(closed).toHaveBeenCalledTimes(1);
        expect(count()).toBe(0);
    });

    it('stays when it is only touched: a light pull, even a quick one, is not a fling', async () => {
        const el = await shown();
        // 50 px in 40 ms, a flick of the mouse / 50 px за 40 мс, взмах мыши
        pointer(el, 'pointerdown', 100, 50, { timeStamp: 0 });
        pointer(el, 'pointermove', 125, 50, { timeStamp: 20 });
        pointer(el, 'pointermove', 150, 50, { timeStamp: 40 });
        pointer(el, 'pointerup', 150, 50, { timeStamp: 40 });
        await wait(450);
        expect(count()).toBe(1);
        expect(el.style.transform).toBe('');
        // carried to the middle and let go slowly: it is carried about, it stays / донесён до середины и отпущен медленно: тост носят, он остаётся
        pointer(el, 'pointerdown', 100, 50, { timeStamp: 0 });
        pointer(el, 'pointermove', 200, 50, { timeStamp: 400 });
        pointer(el, 'pointermove', 280, 50, { timeStamp: 800 });
        pointer(el, 'pointerup', 280, 50, { timeStamp: 800 });
        await wait(450);
        expect(count()).toBe(1);
    });

    it('goes to the left as well', async () => {
        const el = await shown();
        swipe(el, -300);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('goes on a quick fling of a fifth of its width', async () => {
        const el = await shown();
        swipe(el, 100);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('comes back when it was carried quickly, held still and then let go', async () => {
        const el = await shown();
        pointer(el, 'pointerdown', 100, 50, { timeStamp: 0 });
        pointer(el, 'pointermove', 130, 50, { timeStamp: 10 });
        pointer(el, 'pointermove', 160, 50, { timeStamp: 20 });
        pointer(el, 'pointerup', 160, 50, { timeStamp: 620 });
        await wait(30);
        expect(count()).toBe(1);
        expect(el.style.transform).toBe('');
    });

    it('comes back when it was not carried far enough', async () => {
        const el = await shown();
        pointer(el, 'pointerdown', 100, 50);
        pointer(el, 'pointermove', 140, 50, { timeStamp: 500 });
        pointer(el, 'pointermove', 150, 50, { timeStamp: 1000 });
        pointer(el, 'pointerup', 150, 50, { timeStamp: 1000 });
        await wait(30);
        expect(el.style.transform).toBe('');
        expect(el.style.opacity).toBe('');
        expect(count()).toBe(1);
    });

    it('is not a swipe when the finger goes up and down: the page scrolls', async () => {
        const el = await shown();
        pointer(el, 'pointerdown', 100, 50);
        pointer(el, 'pointermove', 104, 150, { timeStamp: 100 });
        pointer(el, 'pointermove', 300, 160, { timeStamp: 200 });
        pointer(el, 'pointerup', 300, 160, { timeStamp: 200 });
        expect(el.style.transform).toBe('');
        expect(count()).toBe(1);
    });

    it('works with a mouse as well, the left button only', async () => {
        const el = await shown();
        // the right button never starts it / правая кнопка его не начинает
        pointer(el, 'pointerdown', 100, 50, { pointerType: 'mouse', button: 2 });
        pointer(el, 'pointermove', 400, 50, { pointerType: 'mouse', button: 2, timeStamp: 50 });
        pointer(el, 'pointerup', 400, 50, { pointerType: 'mouse', button: 2, timeStamp: 50 });
        expect(el.style.transform).toBe('');
        expect(count()).toBe(1);
        // the left one carries it away / левая уносит
        pointer(el, 'pointerdown', 100, 50, { pointerType: 'mouse' });
        pointer(el, 'pointermove', 250, 50, { pointerType: 'mouse', timeStamp: 50 });
        pointer(el, 'pointermove', 400, 50, { pointerType: 'mouse', timeStamp: 100 });
        pointer(el, 'pointerup', 400, 50, { pointerType: 'mouse', timeStamp: 100 });
        await wait(400);
        expect(count()).toBe(0);
    });

    it('does not start from a button: the action keeps its click', async () => {
        const onClick = vi.fn();
        const el = await shown({ actions: [{ label: 'Undo', onClick }] });
        const button = el.querySelector('button') as HTMLElement;
        swipe(el, 300, true, button);
        expect(el.style.transform).toBe('');
        button.click();
        expect(onClick).toHaveBeenCalledTimes(1);
    });
});

describe('the time of a toast in the hand', () => {
    it('stands while it is carried and runs again when it comes back', async () => {
        const el = await shown({ timeout: 200 });
        pointer(el, 'pointerdown', 100, 50);
        pointer(el, 'pointermove', 140, 50, { timeStamp: 500 });
        await wait(350);
        expect(count()).toBe(1);
        pointer(el, 'pointerup', 140, 50, { timeStamp: 1000 });
        await wait(500);
        expect(count()).toBe(0);
    });

    it('is not left in the hand when the window loses the focus', async () => {
        const el = await shown({ timeout: 200 });
        pointer(el, 'pointerdown', 100, 50);
        pointer(el, 'pointermove', 140, 50, { timeStamp: 500 });
        window.dispatchEvent(new Event('blur'));
        await wait(30);
        expect(el.style.transform).toBe('');
        // the clock waits for the window, not for the finger: it runs again with the focus back / часы ждут окно, а не палец
        window.dispatchEvent(new Event('focus'));
        await wait(500);
        expect(count()).toBe(0);
    });
});

describe('swipeToClose off', () => {
    it('keeps the toast, for one and for all', async () => {
        const el = await shown({ swipeToClose: false });
        expect(el.classList.contains('tao-toast--swipeable')).toBe(false);
        swipe(el, 300);
        expect(el.style.transform).toBe('');
        expect(count()).toBe(1);
        toast.dismiss();
        await wait(400);

        toast.defaults({ swipeToClose: false });
        toast({ message: 'Held', timeout: 0, swipeDirections: ['left', 'right'] });
        await wait(20);
        Object.defineProperty(item(), 'offsetWidth', { value: 400, configurable: true });
        swipe(item(), 300);
        expect(count()).toBe(1);
        // one toast turns it back on / один тост включает снова
        toast({ message: 'Free', timeout: 0, swipeToClose: true });
        await wait(20);
        expect(document.querySelectorAll('.tao-toast--swipeable').length).toBe(1);
    });

    it('is on by default', async () => {
        const el = await shown();
        expect(el.classList.contains('tao-toast--swipeable')).toBe(true);
    });

    it('no direction at all is the same as off', async () => {
        const el = await shown({ swipeDirections: [] });
        expect(el.classList.contains('tao-toast--swipeable')).toBe(false);
        swipe(el, 300);
        expect(count()).toBe(1);
    });
});

// 6.5.0: a toast goes towards its nearest edge; a sideways swipe at the edge of a phone is its «back» gesture
// 6.5.0: тост уходит к ближайшему краю; боковой жест у края телефона — его жест «назад»
// a swipe of `to` px up (negative) or down in 100 ms / смахивание на `to` px вверх (минус) или вниз за 100 мс
function swipeY(el: Element, to: number, up = true) {
    pointer(el, 'pointerdown', 100, 200, { timeStamp: 0 });
    pointer(el, 'pointermove', 100, 200 + to / 2, { timeStamp: 50 });
    pointer(el, 'pointermove', 100, 200 + to, { timeStamp: 100 });
    if (up) {
        pointer(el, 'pointerup', 100, 200 + to, { timeStamp: 100 });
    }
}

async function placed(position: string, options: Record<string, unknown> = {}) {
    host();
    toast({ message: 'Saved', timeout: 0, position, ...options } as never);
    await wait(20);
    Object.defineProperty(item(), 'offsetWidth', { value: 400, configurable: true });
    return item();
}

describe('the ways a toast goes', () => {
    it('a top toast goes up, and is held back the other way and sideways', async () => {
        const el = await placed('topCenter');
        // down: it gives a little and comes back / вниз: чуть поддаётся и возвращается
        swipeY(el, 100, false);
        const held = parseFloat(el.style.transform.replace('translateY(', ''));
        expect(held).toBeGreaterThan(0);
        expect(held).toBeLessThan(20);
        expect(Number(el.style.opacity)).toBe(1);
        pointer(el, 'pointerup', 100, 300, { timeStamp: 100 });
        await wait(30);
        expect(count()).toBe(1);
        expect(el.style.transform).toBe('');
        // sideways is the back gesture and the page's: untouched / вбок: жест «назад» и дело страницы: не трогаем
        swipe(el, 300);
        expect(el.style.transform).toBe('');
        expect(count()).toBe(1);
        // up: it goes, towards where it went / вверх: уходит туда, куда шёл
        swipeY(el, -80);
        // never back towards where it was: a toast is short, and 24 px past its own height is nearer than the hand took it
        // (the happy-dom toast is 0 px high, so 24 px past it is only 24)
        expect(el.style.transform).toBe('translateY(-80px)');
        expect(el.style.opacity).toBe('0');
        expect(el.hasAttribute('data-tao-swiped')).toBe(true);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('a bottom toast goes down, not up', async () => {
        const el = await placed('bottomCenter');
        swipeY(el, -80);
        await wait(30);
        expect(count()).toBe(1);
        swipeY(el, 80);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('a corner toast goes to the edge it is at, and up or down: topRight goes up and right, not left', async () => {
        let el = await placed('topRight');
        swipe(el, -300);
        await wait(30);
        expect(count()).toBe(1);
        swipe(el, 300);
        await wait(400);
        expect(count()).toBe(0);
        el = await placed('topRight');
        swipeY(el, -80);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('takes the ways it is given, for one toast and for all', async () => {
        let el = await placed('topCenter', { swipeDirections: ['left'] });
        swipe(el, 300);
        await wait(30);
        expect(count()).toBe(1);
        swipe(el, -300);
        await wait(400);
        expect(count()).toBe(0);
        toast.defaults({ swipeDirections: ['down'] });
        el = await placed('topCenter');
        swipeY(el, -80);
        await wait(30);
        expect(count()).toBe(1);
        swipeY(el, 80);
        await wait(400);
        expect(count()).toBe(0);
    });

    it('a touch that starts in the strip at the edge of the screen is left to the back gesture, a mouse is not', async () => {
        const el = await shown();
        // happy-dom's window is 1024 px wide / окно happy-dom шириной 1024 px
        pointer(el, 'pointerdown', 6, 50, { timeStamp: 0 });
        pointer(el, 'pointermove', 106, 50, { timeStamp: 50 });
        pointer(el, 'pointermove', 306, 50, { timeStamp: 100 });
        expect(el.style.transform).toBe('');
        pointer(el, 'pointerup', 306, 50, { timeStamp: 100 });
        pointer(el, 'pointerdown', 6, 50, { pointerType: 'mouse', timeStamp: 0 });
        pointer(el, 'pointermove', 106, 50, { pointerType: 'mouse', timeStamp: 50 });
        expect(el.style.transform).not.toBe('');
        pointer(el, 'pointerup', 106, 50, { pointerType: 'mouse', timeStamp: 600 });
        toast.dismiss();
        await wait(400);
        // a toast that goes up or down only has nothing to lose at the edge / тосту, что уходит только вверх-вниз, у края терять нечего
        const top = await placed('topCenter');
        pointer(top, 'pointerdown', 6, 200, { timeStamp: 0 });
        pointer(top, 'pointermove', 6, 150, { timeStamp: 50 });
        expect(top.style.transform).toContain('translateY');
    });

    it('leaves to the page the pan along the axis it does not go on', async () => {
        const sideways = await shown();
        expect(sideways.classList.contains('tao-toast--swipe-y')).toBe(false);
        expect(sideways.classList.contains('tao-toast--swipe-xy')).toBe(false);
        toast.dismiss();
        await wait(400);
        const up = await placed('topCenter');
        expect(up.classList.contains('tao-toast--swipe-y')).toBe(true);
        expect(up.classList.contains('tao-toast--swipe-xy')).toBe(false);
        toast.dismiss();
        await wait(400);
        const corner = await placed('topRight');
        expect(corner.classList.contains('tao-toast--swipe-xy')).toBe(true);
    });
});
