// @vitest-environment node
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { describe, expect, it } from 'vitest';
import * as lib from '../src/index';
import { TaoUI } from '../src/plugin';
import { localeRu, taoLocale } from '../src/locale';

// Nuxt is a first-class target (README), so every component must render on the server
// without touching window / document. This runs in a plain Node environment on purpose.
// Nuxt — целевая платформа, поэтому каждый компонент должен рендериться на сервере без window / document.

const skip = new Set([
    // host components that only make sense with the imperative api / компоненты-хосты
    'TaoToastViewport',
    'TaoConfirmHost',
]);

// props that are required to mount at all / обязательные пропсы
const props: Record<string, Record<string, unknown>> = {
    TaoScrubber: { modelValue: 0, length: 10 },
    TaoTabs: { modelValue: 'a', items: [{ id: 'a', label: 'A' }] },
    TaoModal: { modelValue: true },
    TaoDrawer: { modelValue: true },
    TaoCommandList: { items: [{ id: 'a', label: 'A', icon: 'tao-info' }] },
    TaoCommandPalette: { modelValue: true, items: [{ id: 'a', label: 'A' }] },
    TaoTooltip: { content: 'hint' },
    TaoIcon: { name: 'x' },
    TaoSlider: { modelValue: 1 },
    TaoRangeSlider: { modelValue: [1, 2] },
    TaoImage: { src: 'a.png', zoomable: true },
    TaoImageViewer: { modelValue: true, src: 'a.png', caption: 'A picture' },
    TaoTable: { columns: [{ id: 'a', label: 'A' }], rows: [{ a: 1 }] },
    TaoRadio: { value: 1 },
    TaoSegmentedOption: { value: 1 },
    TaoSpoilerGroup: {},
    TaoMenu: { items: [], open: false, anchor: null },
    TaoMenubar: { items: [{ id: 'file', label: 'File', items: [{ id: 'n', label: 'New' }] }] },
    TaoChecklist: { items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B', description: 'b' }], modelValue: ['a'], selectAll: true, counter: true, legend: 'L' },
    TaoMarquee: { text: 'A long line that runs round and round' },
    TaoTimeline: { items: [{ id: 'a', title: 'Paid', time: '12:00', datetime: '2026-05-12T12:00', tone: 'success' }, { id: 'b', title: 'Sent', icon: 'tao-check' }], active: 'b', align: 'alternate' },
    TaoTree: { items: [{ id: 'a', label: 'A', children: [{ id: 'b', label: 'B' }] }, { id: 'c', label: 'C', hasChildren: true }], expanded: ['a'], checkable: true, checked: ['b'] },
    TaoWorkbench: {},
    TaoShell: { items: [{ id: 'a', label: 'A', icon: 'tao-circle' }], modelValue: 'a', projects: [{ id: 'p', title: 'P' }], action: { label: 'New' }, languages: ['en', 'ru'] },
    TaoNav: { items: [{ id: 'a', label: 'A', icon: 'tao-circle' }, { id: 'b', label: 'B', href: '/b', badge: 2 }], modelValue: 'a' },
    TaoContextMenu: { items: [] },
    TaoBreadcrumb: { items: [{ label: 'Home', to: '/' }] },
    TaoColorInput: { modelValue: '#ff8800' },
    TaoProp: { label: 'Width', hint: 'px' },
    TaoColorPicker: { modelValue: '#ff8800' },
    TaoCopy: { text: 'copy me' },
    TaoThemeToggle: {},
    TaoLanguageSwitch: { languages: ['ru', 'en'], modelValue: 'ru' },
    TaoTour: { step: { id: 'a', target: '#x', title: 'T', text: 'text' }, index: 0, count: 2 },
    TaoSparkline: { values: [1, 3, null, 2], area: true, dot: true, label: 'Trend' },
    TaoMeter: { value: 70, low: 20, high: 80, label: 'Disk', valueText: true },
    TaoHeatmap: { values: [[1, 200], [null, 900]], rows: ['Mon', 'Tue'], cols: ['1 am', '2 am'], label: 'Orders' },
    TaoDonut: { segments: [{ label: 'A', value: 2 }, { label: 'B', value: 1, tone: 'danger' }], legend: true },
};

const components = Object.entries(lib).filter(
    ([name, value]) => /^Tao[A-Z]/.test(name) && typeof value === 'object' && value !== null && !skip.has(name),
);

describe('server-side rendering', () => {
    it('finds the components to check', () => {
        expect(components.length).toBeGreaterThan(55);
    });

    it.each(components)('%s renders on the server', async (name, component) => {
        const app = createSSRApp({
            render: () => h(component as never, props[name] ?? {}, { default: () => 'x' }),
        });
        // components that read optional injections are mounted standalone, as a user would
        const html = await renderToString(app);
        expect(typeof html).toBe('string');
    });
});

describe('language on the server', () => {
    const render = async (options?: { locale: typeof localeRu }) => {
        const app = createSSRApp({ render: () => h(lib.TaoSelect as never, { items: [] }) });
        app.use(TaoUI, options);
        return renderToString(app);
    };

    it('a locale given to one app does not leak into the next request', async () => {
        expect(await render({ locale: localeRu })).toContain('Выберите');
        expect(await render()).toContain('Select');
        expect(await render()).not.toContain('Выберите');
        expect(taoLocale().code).toBe('en-US'); // the global locale of the process stays English
    });
});
