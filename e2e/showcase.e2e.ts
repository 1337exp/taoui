import type { Browser, Page } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launch, newPage, section, startShowcase } from './harness';

// What the unit tests cannot see: real layout, computed style, real focus, the media query of reduced motion. About ten checks of the
// promises the kit makes, against the showcase in a real Chrome or Edge.
// То, чего не видят модульные тесты: настоящая вёрстка, вычисленные стили, настоящий фокус, media query reduced motion. Около десяти проверок
// обещаний набора против витрины в настоящем Chrome или Edge.

let server: Awaited<ReturnType<typeof startShowcase>>;
let browser: Browser | null = null;

beforeAll(async () => {
    browser = await launch();
    if (!browser) throw new Error('Neither Chrome nor Edge could be launched: the real-browser tests need one of them');
    server = await startShowcase();
});
afterAll(async () => {
    await browser?.close();
    server?.stop();
});

async function open(options: { reducedMotion?: 'reduce' | 'no-preference' } = {}) {
    const { context, page } = await newPage(browser!, server.url, options);
    return { page, close: () => context.close() };
}

/** The nth button in the section whose heading matches. / n-я кнопка в разделе, чей заголовок подходит. */
const sectionButton = (page: Page, heading: RegExp, nth = 0) => page.locator('section', { has: page.locator('h2', { hasText: heading }) }).locator('button').nth(nth);

const anyInert = (page: Page) => page.evaluate(() => [...document.body.children].some((el) => el.hasAttribute('inert')));

describe('the kit in a real browser', () => {
    it('the CSS of an app outside of the layers beats the kit, without !important', async () => {
        const { page, close } = await open();
        await section(page, 'button');
        const colour = await page.evaluate(() => {
            const style = document.createElement('style');
            // no transition: a computed value read in the middle of one is not the end value
            style.textContent = '.tao-button { background-color: rgb(1, 2, 3); transition: none; }';
            document.head.append(style);
            return getComputedStyle(document.querySelector('.tao-button')!).backgroundColor;
        });
        expect(colour).toBe('rgb(1, 2, 3)');
        await close();
    });

    it('one radius knob: the steps are whole pixels and follow the base', async () => {
        const { page, close } = await open();
        const radii = await page.evaluate(() => {
            const probe = document.createElement('div');
            document.body.append(probe);
            const read = () =>
                ['sm', 'md', 'lg', 'xl'].map((step) => {
                    probe.style.borderRadius = `var(--tao-radius-${step})`;
                    return getComputedStyle(probe).borderTopLeftRadius;
                });
            const rest = read();
            document.documentElement.style.setProperty('--tao-radius-base', '16px');
            const wide = read();
            probe.remove();
            return { rest, wide };
        });
        expect(radii.rest).toEqual(['6px', '10px', '14px', '18px']);
        expect(radii.wide).toEqual(['12px', '16px', '20px', '24px']);
        await close();
    });

    it('a modal makes the page inert, keeps the Tab inside, and gives everything back on Escape', async () => {
        const { page, close } = await open();
        await section(page, 'modal');
        await sectionButton(page, /^TaoModal/).click();
        const dialog = page.locator('[role="dialog"]').first();
        await dialog.waitFor();
        expect(await anyInert(page)).toBe(true);
        for (let i = 0; i < 12; i += 1) {
            await page.keyboard.press('Tab');
            expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        }
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'detached' });
        expect(await anyInert(page)).toBe(false);
        await close();
    });

    it('confirm(): the focus is inside, the scrim answers', async () => {
        const { page, close } = await open();
        await section(page, 'confirm');
        await sectionButton(page, /confirm\(\)/).click();
        const panel = page.locator('[role="alertdialog"]');
        await panel.waitFor();
        expect(await panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        await page.locator('.tao-confirm__overlay').click({ position: { x: 5, y: 5 } });
        await panel.waitFor({ state: 'detached' });
        await close();
    });

    it('a toast is a status, and its countdown stands while the pointer is over it', async () => {
        const { page, close } = await open();
        await section(page, 'toast');
        await sectionButton(page, /toast\(\)/).click();
        const toast = page.locator('.tao-toast').first();
        await toast.waitFor();
        expect(await toast.getAttribute('role')).toBe('status');
        await toast.hover();
        expect(await page.locator('.tao-toast__progress').first().evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
        await close();
    });

    it('a danger toast is an alert and keeps its implicit assertive politeness', async () => {
        const { page, close } = await open();
        await section(page, 'toast');
        await sectionButton(page, /toast\(\)/, 1).click();
        const toast = page.locator('.tao-toast').first();
        await toast.waitFor();
        expect(await toast.getAttribute('role')).toBe('alert');
        expect(await toast.getAttribute('aria-live')).toBeNull();
        await close();
    });

    it('a toast is swiped towards its nearest edge: a top one goes up, it follows the pointer, a short pull brings it back, a long one takes it away', async () => {
        const { page, close } = await open();
        await section(page, 'toast');
        await sectionButton(page, /toast\(\)/).click();
        const toast = page.locator('.tao-toast').first();
        await toast.waitFor();
        // under the pointer at once, so the 3 s of its life stand while the test works; the bounce of its entrance is over after that wait:
        // an animation outranks the inline transform
        await toast.hover();
        await page.waitForTimeout(500);
        const box = (await toast.boundingBox())!;
        const y = box.y + box.height / 2;
        const x = box.x + box.width / 2;
        const lift = () => toast.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
        const span = Math.max(box.height * 2, 120);

        // a short pull follows the pointer, and on release it comes back
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y - 15, { steps: 3 });
        await page.mouse.move(x, y - 30, { steps: 3 });
        expect(await lift()).toBeLessThan(-20);
        await page.waitForTimeout(500); // slow: a pull that stands still has no speed
        await page.mouse.up();
        await page.waitForTimeout(500);
        expect(await lift()).toBe(0);

        // the other way it is held back: it gives a little and no more
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y + 90, { steps: 6 });
        const held = await lift();
        expect(held).toBeGreaterThan(0);
        expect(held).toBeLessThan(20);
        await page.mouse.up();
        await page.waitForTimeout(500);
        expect(await lift()).toBe(0);

        // a long one takes it away
        const pull = span * 0.7;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x, y - pull, { steps: 8 });
        // it must leave the way it went: it never comes back towards the middle on its way out (it once slid back, down and faded)
        await page.evaluate(() => {
            const el = document.querySelector('.tao-toast')!;
            const w = window as unknown as { __most: number };
            w.__most = -Infinity;
            const start = performance.now();
            const frame = () => {
                const r = el.getBoundingClientRect();
                if (r.width) w.__most = Math.max(w.__most, r.top);
                if (performance.now() - start < 900) requestAnimationFrame(frame);
            };
            frame();
        });
        await page.mouse.up();
        await page.waitForTimeout(1000);
        const most = await page.evaluate(() => (window as unknown as { __most: number }).__most);
        expect(most).toBeLessThan(box.y - pull * 0.9);
        await toast.waitFor({ state: 'detached' });
        await close();
    });

    it('a sideways pull does not move a top toast: that move is the back gesture of a phone and the page\'s', async () => {
        const { page, close } = await open();
        await section(page, 'toast');
        await sectionButton(page, /toast\(\)/).click();
        const toast = page.locator('.tao-toast').first();
        await toast.waitFor();
        await toast.hover();
        await page.waitForTimeout(500);
        const box = (await toast.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 3, { steps: 4 });
        const matrix = await toast.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform));
        expect(matrix.m41).toBe(0);
        expect(matrix.m42).toBe(0);
        await page.mouse.up();
        await close();
    });

    it('a corner toast goes to its edge and up or down: bottomRight goes right, and is held back going up', async () => {
        const { page, close } = await open();
        await section(page, 'toast');
        await sectionButton(page, /toast\(\)/, 5).click();
        const toast = page.locator('.tao-toast').first();
        await toast.waitFor();
        await toast.hover();
        await page.waitForTimeout(500);
        const box = (await toast.boundingBox())!;
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        const matrix = () => toast.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform));
        // up is not its way: held back / вверх не его путь: придержан
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 3, y - 90, { steps: 6 });
        const up = (await matrix()).m42;
        expect(up).toBeLessThan(0);
        expect(up).toBeGreaterThan(-20);
        await page.mouse.up();
        await page.waitForTimeout(500);
        // right is: it goes / вправо его путь: уходит
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + box.width * 0.6, y, { steps: 8 });
        expect((await matrix()).m41).toBeGreaterThan(box.width * 0.5);
        await page.mouse.up();
        await toast.waitFor({ state: 'detached' });
        await close();
    });

    it('TaoSelect: the focus stays on the trigger, the arrows move the active option, Escape closes', async () => {
        const { page, close } = await open();
        await section(page, 'select');
        const trigger = page.locator('.tao-select__trigger').first();
        await trigger.focus();
        await page.keyboard.press('ArrowDown');
        await page.locator('.tao-select__panel [role="listbox"]').first().waitFor();
        expect(await trigger.getAttribute('aria-expanded')).toBe('true');
        expect(await trigger.evaluate((el) => el === document.activeElement)).toBe(true);
        const before = await trigger.getAttribute('aria-activedescendant');
        await page.keyboard.press('ArrowDown');
        expect(await trigger.getAttribute('aria-activedescendant')).not.toBe(before);
        await page.keyboard.press('Escape');
        expect(await trigger.getAttribute('aria-expanded')).toBe('false');
        await close();
    });

    it('the app shell: the skip link moves the focus to <main> without touching the address', async () => {
        const { page, close } = await open();
        await section(page, 'starters');
        const skip = page.locator('.tao-shell__skip').first();
        await skip.focus();
        const before = page.url();
        await page.keyboard.press('Enter');
        expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('MAIN');
        expect(page.url()).toBe(before);
        await close();
    });

    it('prefers-reduced-motion: the skeleton does not pulse (and it does without the preference)', async () => {
        const calm = await open({ reducedMotion: 'reduce' });
        await section(calm.page, 'skeleton');
        const calmName = await calm.page.locator('.tao-skeleton').first().evaluate((el) => getComputedStyle(el).animationName);
        await calm.close();
        const live = await open();
        await section(live.page, 'skeleton');
        const liveName = await live.page.locator('.tao-skeleton').first().evaluate((el) => getComputedStyle(el).animationName);
        await live.close();
        expect(calmName).toBe('none');
        expect(liveName).not.toBe('none');
    });

    it('TaoWorkbench: a tool shows its hint, opens a panel of the size in the model, and the divider resizes it', async () => {
        const { page, close } = await open();
        await section(page, 'workbench');
        const box = page.locator('.demo-workbench-box');
        await box.scrollIntoViewIfNeeded();
        const tool = box.locator('.tao-workbench__rail--left .tao-workbench__tool').nth(1);
        await tool.hover();
        await page.locator('.tao-tooltip[role="tooltip"]').waitFor();
        expect(await page.locator('.tao-tooltip').innerText()).toContain('Search');
        await tool.click();
        const panel = box.locator('.tao-workbench__panel').first();
        expect(await tool.getAttribute('aria-pressed')).toBe('true');
        const before = (await panel.boundingBox())!.width;
        expect(before).toBeGreaterThan(200);
        expect(before).toBeLessThan(280);
        // the divider next to the left panel: drag it 60px to the right (the lines between the groups of tools are separators too, so ask for the handle)
        const handle = box.locator('.tao-split__handle').first();
        const at = (await handle.boundingBox())!;
        await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
        await page.mouse.down();
        await page.mouse.move(at.x + at.width / 2 + 60, at.y + at.height / 2, { steps: 5 });
        await page.mouse.up();
        const after = (await panel.boundingBox())!.width;
        expect(after).toBeGreaterThan(before + 40);
        // a closed side leaves no divider on the screen
        await box.locator('.tao-workbench__close').first().click();
        expect(await box.locator('.tao-workbench__panel').count()).toBe(0);
        await close();
    });

    it('TaoWorkbench: a panel anchored to the end keeps its size when its box is resized, and the workspace takes the change', async () => {
        const { page, close } = await open();
        await section(page, 'workbench');
        const box = page.locator('.demo-workbench-box');
        await box.scrollIntoViewIfNeeded();
        await box.locator('.tao-workbench__rail--right .tao-workbench__tool').first().click();
        const panel = box.locator('.tao-workbench__panel').last();
        const main = box.locator('.tao-workbench__main');
        const panelBefore = (await panel.boundingBox())!.width;
        const mainBefore = (await main.boundingBox())!.width;
        // the box itself, not the window: the showcase column has a maximum width, so a bigger window changes nothing
        // сам блок, не окно: у колонки витрины есть максимальная ширина, и окно побольше ничего не меняет
        // as much as the workspace can give and still keep its minimum (240px): below that the frame has nothing to keep
        // сколько рабочая область может отдать, не выйдя за свой минимум (240px): ниже рамке уже нечего держать
        const shrink = Math.min(150, Math.floor(mainBefore) - 250);
        expect(shrink).toBeGreaterThan(10);
        const boxWidth = (await box.boundingBox())!.width;
        await box.evaluate((el, width) => {
            el.style.boxSizing = 'border-box';
            el.style.width = `${width}px`;
        }, boxWidth - shrink);
        await page.waitForTimeout(400);
        const panelAfter = (await panel.boundingBox())!.width;
        const mainAfter = (await main.boundingBox())!.width;
        expect(Math.abs(panelAfter - panelBefore)).toBeLessThan(2);
        expect(Math.abs(mainBefore - mainAfter - shrink), `main ${mainBefore} -> ${mainAfter}, panel ${panelBefore} -> ${panelAfter}`).toBeLessThan(4);
        await close();
    });

    it('TaoWorkbench: closing a panel with the mouse gives the focus back to its tool without lighting the hint; the keyboard still shows it', async () => {
        const { page, close } = await open();
        await section(page, 'workbench');
        const box = page.locator('.demo-workbench-box');
        await box.scrollIntoViewIfNeeded();
        await box.locator('.tao-workbench__panel .tao-workbench__close').first().click();
        await page.waitForTimeout(300);
        expect(await page.evaluate(() => document.activeElement?.getAttribute('data-tao-tool'))).toMatch(/^left:/);
        expect(await page.locator('.tao-tooltip').count()).toBe(0);
        // the keyboard: leave the rail and come back to a tool with Tab
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        await page.waitForTimeout(300);
        expect(await page.locator('.tao-tooltip').count()).toBeGreaterThan(0);
        await close();
    });

    it('TaoCarousel centered loop: a quick run of clicks never shows the empty end of the copies, never rewinds a set, and the strip is back in the middle set at once', async () => {
        const { page, close } = await open();
        await section(page, 'carousel');
        const result = await page.evaluate(async () => {
            const root = document.querySelector('.tao-carousel--centered:has(.tao-carousel__toggle)')!;
            const track = root.querySelector<HTMLElement>('.tao-carousel__track')!;
            const next = root.querySelector<HTMLElement>('.tao-carousel__nav--next')!;
            const first = track.children[0] as HTMLElement;
            const slot = first.getBoundingClientRect().width / (Number.parseFloat(getComputedStyle(first).scale) || 1) + Number.parseFloat(getComputedStyle(track).columnGap);
            const total = track.children.length / 3;
            const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
            let min = Infinity;
            let max = 0;
            const timer = setInterval(() => {
                const at = track.scrollLeft / slot;
                min = Math.min(min, at);
                max = Math.max(max, at);
            }, 4);
            await wait(900);
            min = Infinity;
            max = 0;
            for (let i = 0; i < 70; i += 1) {
                next.click();
                await wait(45);
            }
            const during = { min, max };
            const t0 = performance.now();
            let backAtMiddle = -1;
            while (performance.now() - t0 < 1500) {
                const at = track.scrollLeft / slot;
                if (at >= total && at < 2 * total && Math.abs(at - Math.round(at)) < 0.01) {
                    backAtMiddle = performance.now() - t0;
                    break;
                }
                await wait(8);
            }
            clearInterval(timer);
            return { during, backAtMiddle, total, n: track.children.length };
        });
        // the strip stays within half a set of the middle set all the time (never near the empty ends of the copies, never a rewind
        // through a whole set: the way out of it is a hop by a whole set, a single frame that looks like nothing)
        // лента всё время в пределах полунабора от среднего набора (не у пустых краёв копий и без перемотки целого набора:
        // выход из него — прыжок на целый набор в один кадр, который не виден)
        expect(result.during.min, JSON.stringify(result)).toBeGreaterThan(result.total / 2 - 0.1);
        expect(result.during.max, JSON.stringify(result)).toBeLessThan(result.total * 2.5 + 0.1);
        expect(result.backAtMiddle, JSON.stringify(result)).toBeGreaterThanOrEqual(0);
        expect(result.backAtMiddle, JSON.stringify(result)).toBeLessThan(900);
        await close();
    });

    it('TaoCarousel centered loop: a fast drag and a throw of the mouse go round without reaching the empty end of the copies', async () => {
        const { page, close } = await open();
        await section(page, 'carousel');
        const sel = '.tao-carousel--centered:has(.tao-carousel__toggle)';
        const track = page.locator(`${sel} .tao-carousel__track`);
        await track.scrollIntoViewIfNeeded();
        await page.evaluate((s) => {
            const root = document.querySelector(s)!;
            root.querySelector<HTMLElement>('.tao-carousel__toggle')!.click();
            const tr = root.querySelector<HTMLElement>('.tao-carousel__track')!;
            const f = tr.children[0] as HTMLElement;
            const slot = f.getBoundingClientRect().width / (Number.parseFloat(getComputedStyle(f).scale) || 1) + Number.parseFloat(getComputedStyle(tr).columnGap);
            const state = { min: 1e9, max: 0, slot, n: tr.children.length };
            (window as unknown as { __drag: typeof state }).__drag = state;
            const loop = () => {
                const at = tr.scrollLeft / slot;
                state.min = Math.min(state.min, at);
                state.max = Math.max(state.max, at);
                requestAnimationFrame(loop);
            };
            loop();
        }, sel);
        await page.waitForTimeout(900);
        await page.evaluate(() => Object.assign((window as unknown as { __drag: object }).__drag, { min: 1e9, max: 0 }));
        const box = (await track.boundingBox())!;
        const y = box.y + box.height / 2;
        const cx = box.x + box.width / 2;
        // each way twice: let go at the end of a quick pull back, and in the middle of a pull (a throw)
        // каждая сторона дважды: отпустить в конце быстрого хода назад и посреди хода вперёд (бросок)
        for (const [dir, throwing] of [[-1, false], [1, false], [-1, true], [1, true]] as const) {
            await page.mouse.move(cx, y);
            await page.mouse.down();
            // pulls of several slides between two events
            // рывки на несколько слайдов между двумя событиями
            for (let k = 0; k < 12; k += 1) {
                await page.mouse.move(cx + dir * (k % 2 ? 250 : 900), y, { steps: 2 });
                await page.mouse.move(cx, y, { steps: 1 });
            }
            if (throwing) {
                // a flick: 4 events 10 ms apart and let go at once, about 20 px/ms, so the throw would go dozens of slides
                // щелчок: 4 события через 10 мс и сразу отпустить, около 20 пикс/мс, бросок прошёл бы десятки слайдов
                await page.mouse.move(cx, y);
                for (let i = 1; i <= 4; i += 1) {
                    await page.waitForTimeout(10);
                    await page.mouse.move(cx + dir * i * 200, y);
                }
            }
            await page.mouse.up();
            await page.waitForTimeout(1600);
        }
        const result = await page.evaluate((s) => {
            const state = (window as unknown as { __drag: { min: number; max: number; slot: number; n: number } }).__drag;
            const tr = document.querySelector(s + ' .tao-carousel__track') as HTMLElement;
            return { ...state, rest: tr.scrollLeft / state.slot };
        }, sel);
        const total = result.n / 3;
        expect(result.min, JSON.stringify(result)).toBeGreaterThan(total / 2 - 0.1);
        expect(result.max, JSON.stringify(result)).toBeLessThan(total * 2.5 + 0.1);
        // at rest in the middle set, on a whole slide
        expect(result.rest, JSON.stringify(result)).toBeGreaterThanOrEqual(total - 0.01);
        expect(result.rest, JSON.stringify(result)).toBeLessThan(2 * total);
        expect(Math.abs(result.rest - Math.round(result.rest)), JSON.stringify(result)).toBeLessThan(0.02);
        await close();
    });

    it('TaoCarousel autoplay: a strip that was moved by hand and came back to the same slide starts the clock again, and no fill runs while it moves', async () => {
        const { page, close } = await open();
        await section(page, 'carousel');
        const track = page.locator('.tao-carousel--centered:has(.tao-carousel__toggle) .tao-carousel__track');
        await track.scrollIntoViewIfNeeded();
        // the fill of the current dot, in ms of its animation; null: there is none
        const clock = () =>
            page.evaluate(() => {
                const fill = document.querySelector('.tao-carousel--centered:has(.tao-carousel__toggle) .tao-carousel__dot--active .tao-carousel__fill');
                return fill ? Number(fill.getAnimations()[0]?.currentTime ?? 0) : null;
            });
        // the fill is a window under the pointer later: keep the pointer away so the hover does not pause it
        await page.mouse.move(5, 5);
        // wait for a fill that has run for a second (the interval is 2.5 s, so there is time left to move the strip)
        let before: number | null = null;
        for (let i = 0; i < 60 && !(before !== null && before > 900 && before < 1500); i += 1) {
            await page.waitForTimeout(100);
            before = await clock();
        }
        expect(before).not.toBeNull();
        expect(before!).toBeGreaterThan(900);
        // a small drag of the strip with the mouse and back to the same slide
        const box = (await track.boundingBox())!;
        const y = box.y + box.height / 2;
        await page.mouse.move(box.x + box.width / 2, y);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 - 40, y, { steps: 4 });
        await page.mouse.move(box.x + box.width / 2 - 20, y, { steps: 3 });
        // while the pointer holds the strip and it is moved: no fill
        expect(await clock()).toBeNull();
        const dotIndex = () => page.evaluate(() => [...document.querySelectorAll('.tao-carousel--centered:has(.tao-carousel__toggle) .tao-carousel__dot')].findIndex((d) => d.classList.contains('tao-carousel__dot--active')));
        const slide = await dotIndex();
        // let go without a throw (the pointer stood still): the strip goes back to the slide it left
        // отпускаем без броска (указатель стоял): лента возвращается на слайд, с которого уехала
        await page.waitForTimeout(250);
        await page.mouse.up();
        await page.mouse.move(5, 5);
        // the first reading of a fill after the strip stopped: it starts from nothing, not on from the second it had
        // первое показание заливки после остановки ленты: она начинается с нуля, а не продолжает с набранной секунды
        let after: number | null = null;
        for (let i = 0; i < 60 && after === null; i += 1) {
            await page.waitForTimeout(40);
            after = await clock();
        }
        expect(await dotIndex()).toBe(slide);
        expect(after).not.toBeNull();
        expect(after!).toBeLessThan(300);
        await close();
    });

    it('contrast: every rated pair of the page passes (no danger badge outside of the teaching table)', async () => {
        const { page, close } = await open();
        await section(page, 'a11y');
        expect(await page.locator('.ratio-badge').count()).toBeGreaterThan(5);
        // the table «why a black label» shows a failing white label on purpose
        expect(await page.locator('.ratio-badge.tao-tone-danger:not(.contrast-why__table *)').count()).toBe(0);
        await close();
    });
});
