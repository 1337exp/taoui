<p align="center">
  <img src="https://raw.githubusercontent.com/1337exp/taoui/master/showcase/public/logo/logo-mark.svg" alt="Tao UI" width="96" height="94">
</p>

<h1 align="center">Tao UI</h1>

<p align="center">
  <b>A Vue 3 component library driven by design tokens.</b><br>
  Change a handful of CSS variables and the whole kit follows.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@1337exp/taoui"><img src="https://img.shields.io/npm/v/@1337exp/taoui?color=cb3837&logo=npm" alt="npm"></a>
  <a href="https://github.com/1337exp/taoui/actions/workflows/ci.yml"><img src="https://github.com/1337exp/taoui/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/1337exp/taoui/blob/master/LICENSE"><img src="https://img.shields.io/npm/l/@1337exp/taoui" alt="license"></a>
  <img src="https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/types-included-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
</p>

<p align="center">
  <b>English</b> · <a href="https://github.com/1337exp/taoui/blob/master/README.ru.md">Русский</a> ·
  <a href="#install">Install</a> ·
  <a href="#showcase">Showcase</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/1337exp/taoui/master/docs/media/screenshots/overview-dark.webp" alt="Tao UI components in the dark theme" width="860">
</p>

## Why Tao UI

- **Tokens first.** Colours, radii, spacing and type come from CSS variables in three layers (primitives, semantic, theme). Re-theme the kit, or one panel of it, without touching a component. Size and density are contexts too: set them once on a panel and everything inside follows.
- **Palettes.** Seven ready palettes built from four colours each, or your own at run time (`applyTaoPalette`). The status colours step away from the accent by themselves, and the charts recolour with the theme.
- **Contrast you can trust.** The colour pairs of the themes and palettes are checked by tests against WCAG 2 (4.5:1 for text, 3:1 for a label on a fill); APCA picks whether a label is dark or white. The showcase section **Contrast & keyboard** measures the page you are on, lets you build a palette from four stops with `applyTaoPalette()`, and lists what the keys do. **Layers & theming** shows the real style files in the order the kit imports them and builds an own theme by hand.
- **Adapts without JS.** `TaoNav` turns from a bottom bar into a rail and a side panel, the bento grid reflows, the main action moves with the navigation — by the width of their own container (container queries), not of the window. Nothing jumps after hydration.
- **Keyboard and screen readers.** Menus, the menu bar, the toolbar, the tree and the navigation follow the WAI-ARIA patterns: one Tab stop and arrows inside (roving tabindex), `aria-pressed` toggles, `role="meter"`, focus traps in overlays.
- **Charts the honest way.** Small `TaoSparkline` / `TaoMeter` / `TaoDonut` / `TaoHeatmap` for cards and lines of text; for real charts `taoChartTheme()` hands the theme colours to Chart.js, ECharts or uPlot.
- **Built-in languages.** Placeholders, dates and aria labels in English and Russian, switchable at runtime without a reload.
- **Nuxt and plain Vue.** `TaoLink` picks `NuxtLink`, `RouterLink` or `<a>` by itself. Fully typed ESM, every component tested for server rendering.
- **Ready for AI assistants.** The package ships a skill with a reference of every component, generated from these docs, so an assistant writes Tao UI code instead of guessing.

<table>
  <tr>
    <td width="50%"><img src="https://raw.githubusercontent.com/1337exp/taoui/master/docs/media/clips/color-picker.webp" alt="TaoColorPicker: square, hue strip, HEX / RGB / HSL modes"><br><sub><b>TaoColorPicker</b> — HEX / RGB / HSL, eyedropper, <code>v-model</code> is a hex string</sub></td>
    <td width="50%"><img src="https://raw.githubusercontent.com/1337exp/taoui/master/docs/media/clips/themes.webp" alt="Dark and light themes switching"><br><sub><b>Themes</b> — one attribute, every component follows</sub></td>
  </tr>
  <tr>
    <td><img src="https://raw.githubusercontent.com/1337exp/taoui/master/docs/media/clips/slider.webp" alt="TaoRangeSlider with marks"><br><sub><b>TaoSlider / TaoRangeSlider</b> — marks, discrete scales, vertical</sub></td>
    <td><img src="https://raw.githubusercontent.com/1337exp/taoui/master/docs/media/screenshots/surfaces-dark.webp" alt="flat, grain and glass surfaces"><br><sub><b>Surfaces</b> — flat, grain, glass</sub></td>
  </tr>
</table>

## Components

### Basics

- **TaoBlock** — container with padding and radius
- **TaoButton** — `variant`: `primary` / `secondary` / `ghost` / `text`; `tone` colours any of them (accent by default, neutral, success, danger, warning, info). `v-model:pressed` makes it a toggle (`aria-pressed`); `shortcut="N"` shows the key at the end of the button (`aria-keyshortcuts`; listening to it is the app's job)
- **TaoCard** — card with media / header / title / footer slots and a `#corner` (a tag, a menu button). `#media` can be a photo or `TaoCarousel`; `closable` adds a cross and the `close` event. `flush` is a tile (no padding/shadow, fills the cell); `#overlay` is a scrim on the media; `stripe="top | left | bottom"` with `stripeTone` (a tone or the palette `gradient`) draws a coloured stripe the corners clip; `radius` takes the corners one by one, an array of 1 to 4 lengths in the order of CSS `border-radius` (`[0, 0, 12, 12]` is a sharp top for a straight stripe; the same on `TaoBlock` and `TaoAnimatedBorder`); `square="top"` (a side or a corner, several as an array) makes corners sharp and keeps the radius as it is, the theme token or your own `--tao-radius`
- **TaoCopy** — clipboard icon. After a click, a “Copied” tooltip; if the trigger is gone, the tooltip is too
- **TaoThemeToggle** — the light / dark switch as one icon button (a sun or a moon); reads and flips `data-tao-mode` of `<html>`, or works from `v-model`; `system` adds a third, «follow the system» state (a monitor)
- **TaoLanguageSwitch** — the language of the interface: a globe (`tao-globe`) that opens a list of the languages, each under its own name (`Русский`, `English`, from `Intl.DisplayNames`); `v-model` is the code, it writes `<html lang>`, `icon-only` for a phone; the texts and the storage stay yours
- **TaoTour** — a guided tour: the page goes dim, the target stays lit, a card with an arrow says what it is (a step without a target is a card in the middle; `interactive` lets the user press the target). It only draws: the steps come from you or from TaoUX `tour`
- **TaoMarquee** — one line that never wraps: when it does not fit it runs round with fading edges and a pause at the start of every round, when it fits it stands still. Stops on hover, on focus and on a tap (WCAG 2.2.2); wraps with «reduce motion»; a screen reader reads it once. `text` or inline content in the slot, `speed`, `gap`, `fade` (the left fade takes that much room left of the text: give the parent the padding), `paused`, `pauseOnHover`, `roundPause` (`false`: no rest at the start of a round), `fill` (a line that fits is repeated and runs too: a ticker of quotes) and `reverse`, the content is watched (a new price measures the line again), `decorative` (a ghost for a background line: hidden from a screen reader, no tab stop, no reaction to a cursor or a tap, no selection, no pause between rounds)
- **TaoInput** — text field with v-model, validation, and `#prefix` / `#suffix` slots (icon or text inside the frame); `variant` `outline` / `filled` / `plain` (no frame: an item of a list being edited; `TaoInputNumber`, `TaoCombobox` and `TaoTextarea` take it too)
- **TaoInputGroup** — outer glue: `#before` | field | `#after` (protocol, unit, button)
- **TaoCommandList** — the field and the list of the palette with no window around them, for a page, a side panel or a `TaoPopover`: the same search, keys and rows, `@select` picks and closes nothing, `autofocus`, `focus()`, `reset()`
- **TaoDocTabs** — the tabs of open documents: a cross to close (`@close`: the app closes), a dot for unsaved changes, a preview tab in italics that a double click pins, dragging and Alt + arrows to reorder (`@reorder(from, to)`), the menu key and a right click ask for the app's menu; arrows, Home, End, Delete; a row that does not fit scrolls sideways and keeps the active tab in view
- **TaoCommandPalette** — a dialog (`TaoCommandList` in a window; `modal="false"` is a panel over a living page, the whole screen on a phone) that searches a list of commands (`Ctrl+K`): `items` with `group`, `shortcut`, `keywords`, `disabled`; every word of the query must fit (start of the label, start of a word, any place, letters in order), the matched letters are lit; the arrows, Home, End, Enter, Esc, the focus stays in the field; `@select` runs the pick, the palette listens to no key itself. The search is exported as `matchCommands`
- **TaoModal** — modal with animation and slots; `fullscreen` (or `fullscreen="narrow"`: a page on a phone, a dialog on a computer); `surface="grain"` / `"glass"`, class and attributes on the dialog panel; the content scrolls under a header and a footer that stay
- **TaoDrawer** — side panel (filters, settings), or a bottom sheet with `side="bottom"`. Esc, backdrop click, focus trap — same as the modal; `surface`, class and attributes on the panel. The sheet is pulled down by its grip and header (`swipeToClose`); `show-close="false"` hides only the cross, `#header` is a header of your own
- **TaoSpoiler** — disclosure. `v-model` and `aria-expanded`. Neighbours do not close each other
- **TaoSpoilerGroup** — accordion: `v-model` is the open panel key (`null` = all closed); spoilers take `name`. Without `v-model` the group keeps that key itself
- **TaoTabs** — tabbed sections
- **TaoNav** — navigation between the sections of an app: one list of items (`icon`, `href`, `badge`), three looks. `layout="auto"` picks by the width of TaoNav itself (container queries, no JS): a bottom bar below 600px (more than five items: «More» with a menu), a rail with icons below 840px, a side panel with labels from 840px. With the page in its slot it lays the page out: the bar sticks to the bottom (safe area kept), the side list to the top. `floating` lifts the bar into a detached pill with a shadow (the rail and the side panel stay). `fill` makes it the shell of an app: it takes its parent's height, the page scrolls inside it instead of the document and the footer stands at the bottom of the side panel (a ready shell: the Guide, «Starters»); several children of `#action` stack, and `--tao-nav-compact` (1 on the bar and the rail, 0 on the side) is there for your own pieces in the slots. `indicator="line"` marks the current section with a short accent line instead of a tint. The `#action` slot is the screen's main action and moves with the navigation: round above the bar at the end side, at the top of the rail, extended with its text at the top of the side panel. `select(item, event)` lets a router take over a link. Widths: `--tao-nav-rail-width` (80px), `--tao-nav-drawer-width` (240px); `--tao-nav-action-radius` for the action in the side panel; `surface="glass"` lets the page show blurred through the bar; `#footer` for a small line under the items on the side; `badgeTone="neutral"` keeps the accent on the current item's counter only. The current item is bolder as well as accent-coloured (`--tao-nav-active-weight`). `.tao-nav` is the whole layout, `.tao-nav__panel` the navigation, `.tao-nav__content` the page
- **TaoTooltip** — hover hint, the opposite of the theme (`--tao-tooltip-bg`, `--tao-tooltip-text`, one look for every hint of the kit: the tip of `TaoCopy`, the tip over a cell of `TaoHeatmap`, `taoChartTheme().tooltip`; a hint of your own wears the class `tao-tip` and paints no background); `shortcut` adds the key as a key cap. `placement`: `top` / `bottom` / `left` / `right`, each with `-start` / `-end`; flips at the viewport edge
- **TaoKbd** — a key (`T`, `Ctrl+K`): one look for the key in a button, a tooltip, a menu and a command list. `cap` is a key cap, `plain` is muted text
- **TaoPopover** — click panel with any slot content, Esc and outside click; `placement` as Tooltip. Not a tooltip, not an action menu

### Layout

- **TaoContainer** — max-width (wide / slim / ultra-slim) and centering
- **TaoFlex** — flexbox wrapper: justify / align / direction / wrap / gap
- **TaoSpace** — even gap between children
- **TaoGrid** / **TaoGridItem** — tiles: `min` is a catalog (auto-fill), `cols` is a bento. An adaptive bento takes values per width class of the grid itself (compact < 600px, medium < 840px, expanded): `:cols="{ compact: 3, expanded: 6 }"`, `:col="{ compact: 'full', expanded: 4 }"`, `:order="{ compact: 9 }"` — on a phone the big blocks take the row, small tiles stay three in a row, a side block goes down. A plain number keeps one column on a phone. `rowHeight` fixes the row height, as a mosaic wants. Not masonry
- **TaoDivider** — `solid` (plain border) / `dashed` / `wavy` / `colored` (accent) / `gap`. Optional `text` sits in the middle of any of them; `fade` softens the line ends; `size` is for `gap` (small / medium / large)
- **TaoSplit** — two panes and a gutter. `row` / `column` like Flex. `v-model` is the start size in `%` or `px`; `resizable="false"` locks the gutter. Not Divider.
- **TaoFieldset** — grouped frame: `legend` sits on the top border, `align` is start / center / end
- **TaoAnimatedBorder** — animated border wrapper: the rainbow, the colours of a `tone` (follows the theme) or your own `colors`; a still gradient with `prefers-reduced-motion`

### Forms

- **TaoCheckbox** — checkbox with v-model, pre/post slots, and `indeterminate`
- **TaoChecklist** — checkboxes with one model (the checked values): `select-all` with a mixed state, a `counter` «3 of 5», `strike` for a to-do list (a look only, the checkbox tells the state), `description` per item. A fieldset: in a `TaoFormField` the group takes the label and the error
- **TaoSwitch** — boolean toggle (`role="switch"`)
- **TaoRadio** / **TaoRadioGroup** — classic radios: longer labels, can stack vertically
- **TaoSegmented** / **TaoSegmentedOption** — compact exclusive choice among 2–5 short options. Not tabs. A caption that does not fit wraps to a second line, then ends in an ellipsis (the full text is the hover `title`)
- **TaoSelect** — dropdown with keyboard, same chrome as Input. `size` (`small` / `medium` / `large`, same scale as Button). Clear via “Clear” in the list or Delete; `clearable="false"` turns clearing off, `#clear` replaces the row content
- **TaoPresetInput** — a field with presets, as in an editor (font size, zoom): a compact input, a block of two arrows and a narrow pop-up. The arrows walk the `options` (`default: true` marks what an empty field means, «Auto»; `loop` joins the ends), a number typed by hand is a value too (`custom`); Tab applies and goes on
- **TaoCombobox** — Select with a field: type to filter, `allow-create` writes a custom value into `v-model`, `create` lets the parent append the list. Takes the same `size`, `clearable` and `#clear` as `TaoSelect`
- **TaoTagInput** — a field where typed words become `TaoTag` plates inside it: `v-model` is `string[]`, a tag is added by Enter, a comma, a paste (parted by commas and line breaks) and leaving the field; trimmed, no empty ones, no repeats (case ignored). Each tag has a cross; Backspace in an empty input selects the last tag and the next one removes it, ← → walk the tags, Delete removes the selected one. `max`, `suggestions` (a list under the field, as in `TaoCombobox`), `readOnly`, `size` as `TaoInput`; tags wrap onto new lines; what a screen reader hears comes from the locale (`tagInput`)
- **TaoDate** — a single day: `YYYY-MM-DD`, no time, no timezone. Calendar popup like Select. `editable` makes it a field you type into: `5`, `5.3`, `05.03.26` in the locale's order of day and month (`parseTaoDateInput` is exported, `parse` / `format` take your own)
- **TaoDateRange** — a period: `v-model` is `{ start, end }` or `null`. First click is start, second is end (they swap if end is earlier). An incomplete pick is not written to the model
- **TaoCalendar** — the month calendar itself, inline (no popup): `mode="single"` (`YYYY-MM-DD`) or `"range"` (`{ start, end }`), `min` / `max`, arrows / PageUp / PageDown / Home / End. `TaoDate` and `TaoDateRange` are a field with this calendar in a popup
- **TaoFormField** — shared label / hint / error for form controls
- **TaoShell** — the shell of an app in one component: `TaoNav` (side panel, rail, bar by its own width), the main action (`action`), the project chip with its menu (`projects`, `v-model:project`, `new-project`), the language and the theme (`languages`, or `prefs` from `createKitPrefs`), and the page; on a phone the chip and the tools go up into a thin header by a container query. `v-model:layout` and the readable `v-model:look` (`bar` / `rail` / `drawer`, with `navCompact(look)`) are on `TaoNav` too; `#tools` replaces the tools
- **TaoWorkbench** — the frame of an editor, as in an IDE: a top bar, a left and a right rail, a status bar, tool windows that the rails open (`leftTools`, `rightTools`, `bottomTools`, `v-model:left` / `right` / `bottom`), and the workspace in the middle; every bar has a start and an end (`#top-start`, `#top-end`, …), the panels and the workspace are darker blocks over a soft glow, divided by `TaoSplit` (`v-model:left-size`…, px). Landmarks, a skip link and `F6` between the regions are in it. The starter `editor` shows it whole
- **TaoProp** — a property row, the dense form of a field for inspectors: the caption on the left (`labelWidth`, or `--tao-prop-label-width`), the control or several (`x y`) on the right, a hint or an error under them; it wires the label like `TaoFormField` and the same fields work in it
- **TaoInputNumber** — number with min/max/step and ± on the right. Empty value is `null`. `@commit` fires once when an edit is finished (blur, Enter, ±, arrow), unlike `v-model`, which updates on every keystroke
- **TaoQuantity** — cart quantity: `− | field | +`, integers, stock; minus at the minimum can remove the row
- **TaoDragNumber** — a number field for panels and editors, the kind a 3D tool has: caption, number and unit in one cell. Drag it sideways like a slider (`Shift` slower, `Ctrl` snaps to the step, `Esc` puts it back), click to type (`5`, `0,5`, `5 m`), or use the − / + buttons (hold to repeat) and the arrow keys (`PageUp / `PageDown`, `Home` / `End`). `label`, `unit` (not part of the value), `min` / `max` / `step` / `precision`, `variant="filled"` with `:controls="false"` for a bare column of values; `@commit` fires once per action
- **TaoTextarea** — autosizing multiline. `maxlength` caps input, `count` shows “entered / max”. `variant`: `bar` (default) / `outline` (frame like Input) / `filled` / `plain`; `readonly`; `align`; `blurOnEnter`
- **TaoPinCode** — N cells. By default a click clears the cell and everything to the right (`clear-on="focus"`); `clear-on="input"` replaces the digit only when typing. `format="#-##-##"` draws visual separators (not part of the value; a paste in that shape or as a clean code is split into cells). The last cell blurs and emits `complete`; `status="success | error"` (set after `complete`) glows or shakes the cells and says it to a screen reader; `bordered="false"` is a light style with no frame
- **TaoSlider** / **TaoRangeSlider** — one thumb (`v-model` is a number) or two (`[from, to]`, `minGap`). Mouse, touch, arrows. `marks` (ticks, numbers, `{ value, label }`), `discrete` for stepped scales, `vertical`, `flat`, `format`, `bubble` (the value in a bubble at the thumb, off by default), `zones` (the scale in colour, a dot where a zone ends, `reveal` to paint it as it fills); `variant="thin"` is a thin track for seek / volume
- **TaoColorPicker** — saturation / brightness square, hue and opacity strips, swatches, eyedropper (where the browser has `EyeDropper`), HEX / RGB / HSL input modes. `v-model` is a hex string; `colorModel()` adapts your own colour storage
- **TaoColorInput** — a field with a swatch and the hex text; the picker opens in a popover
- **TaoFileDrop** — drop zone (drag & drop + click). File names listed under the zone, `v-model` is `File[]`. Clearing the whole batch is the parent’s job (`clear-request`); a file that does not fit `accept` comes back in `reject`

### Data display

- **TaoTable** — simple table: columns, empty, loading, sort via `v-model:sort`. `head` tints the header, `lines` draws row rules (both on by default). `striped` starts on the first row; `striped="even"` starts on the second. `clickable` rows work from the keyboard (one Tab stop, the arrows walk the rows, Enter and Space click). In a narrow place: `stack` turns each row into a card under 600px of the table's own width (a container query), `minWidth` keeps the table readable and scrolls it sideways; a column can be `nowrap` or have its own `minWidth`. Generic: the row type comes from `rows` (an interface, a class, a `readonly` array all do) and types the slots and `row-click`; `TaoTableColumn<T>`. Not a datagrid.
- **TaoSparkline** / **TaoMeter** / **TaoDonut** — small charts for a card or a line of text: a trend (`values` with `null` gaps, `area`, `dot`), a measured value in a range (`role="meter"`, coloured by `low` / `high` / `optimum` as the HTML `<meter>`), a share of a whole (`segments`, or one `value` of `max`, `legend`, a centre slot). The series colours are the roles `--tao-color-chart-1…6` (the first is the accent, so palettes recolour them). For axes and tooltips use a chart library: `taoChartTheme()` gives it the theme colours as `rgb()`, `watchTaoChartTheme(apply)` re-applies them on a theme or palette change
- **TaoHeatmap** — a value for each pair of two things (orders by weekday and hour): `values` by `rows` × `cols`, the colour by thresholds (`steps`, round numbers by default) that the legend names («500+»), the faint levels striped, a tip with the exact number. A `role="grid"` the arrows move through, a screen reader reads the row, the column and the number; it fits its container and shows the column names as often as they fit
- **TaoPagination** — pages with ellipsis. Clicking “…” jumps `jump` pages (5 by default). `pageSizes` adds a «Per page» choice (`v-model:page-size`); the first row on screen stays on screen
- **TaoEmpty** — empty list, no results, no access
- **TaoList** / **TaoListItem** — list row: icon, title, caption, hover action. Not Select, not a table; `roving` makes it one Tab stop with the arrows between the rows; `wrap` lets a row that is a sentence wrap instead of an ellipsis
- **TaoTree** — files or objects as a tree: `v-model:expanded`, selection `none | single | multiple` (`v-model:selected`), checkboxes with mixed parents (`checkable`, `v-model:checked`), lazy children (`hasChildren` + `load`), a double click (or Enter) opens a folder or emits `open` for a file, a context menu of the row (`menu`, right click, Menu key, Shift+F10), a `hint` after the name and a `tone` of the label; the selection is grey while the tree has no focus. Rows move by dragging and by Ctrl+X / Ctrl+V (`@move`, which may return a promise; `canDrop`, `movable`; the helper `moveTreeNodes`): the tree asks, the app moves its data. `sort="name"` shows folders first by name, and then a drag only changes the folder. ARIA tree: one tab stop, arrows, `→` / `←` in and out, Home / End, `*`, type-ahead. Slots `#icon`, `#label`, `#suffix` (a mark at the end of the row, always shown), `#actions`; rows on the control tokens (size and density)
- **TaoStages** — stage list: `wait` / `work` / `ok` / `bad`. Not a linear stepper
- **TaoTimeline** — a vertical feed of events: order steps, releases, a log. `active` fills the line up to the current event (`aria-current="step"`), without it the feed is a log of the past; `tone` and `icon` per marker, `#marker` / `#title` / `#content` slots; `align="alternate"` puts events on both sides and folds into one below 480px of its own width
- **TaoSkeleton** — loading placeholder (text / title / circle / rect)
- **TaoCounter** — flipping digits (not an input). `format` is a mask as in `TaoPinCode`: `#` is a digit, any other character is drawn as it is (`##:##:##` a clock, `#,###,###`, `+7 ###`, `### ###₽`); the mask fixes the number of digits, a number that does not fit shows as all nines; `muteZeros` dims the padding zeros
- **TaoCarousel** — strip: full slide with `autoplay`, card with `peek`, row with `per-view`, or `centered` (the current slide in the middle and the biggest, the neighbours smaller, the outer ones faded; with `loop` a seamless cycle with no end). Arrows via `controls` or `#prev` / `#next`; marks under the strip via `indicator` (`dots`, `bars` or `progress`). With `autoplay` the current mark fills over the interval and the slide changes when it is full; hover, keyboard focus, touch, a hidden tab and the pause button stop it, `prefers-reduced-motion` turns it off
- **TaoAvatar** — photo or initials, sizes `small` / `medium` / `large`. Status `dot` and `count`
- **TaoTag** — badge with tones. `#prefix` (avatar), `closable` dismisses the chip, `flat` drops the border
- **TaoAlert** — inline page/form banner (success / error / warning / info); `collapsible` folds the body under the title (find-in-page still finds it)
- **TaoProgress** — static bar (`progress` in %). Percent centered on top, or `showPercentage="right"`; `#left` / `#right` slots are captions, then the percent sits in parentheses on the right. `false` hides it. Width is `minWidth` / `maxWidth`, not the value domain. `shape="ring"` is a circle filling from the top with the percent in the middle (`size`), `wavy` makes its arc a running wave over a flat track, as on Android
- **TaoScrubber** — play / pause, a slider over time with event marks, a “time / length” label. Does not advance time by itself: drive `v-model` with your own clock
- **TaoLoader** — the wait whose end is unknown: `variant` `dots` (default) / `ring` / `wavy` / `pulse` / `diamonds`, `tone`, `size` (a number or small / medium / large), says "Loading" to a screen reader (`label`), breathes under reduced motion; `TaoButton loading` wears the same ring
- **TaoImage** — `<img>` wrapper: fade-in and placeholder. `lazy` turns on native `loading="lazy"`; `zoomable` opens the picture in `TaoImageViewer` on a click
- **TaoImageViewer** — one picture over the whole page on a dark ground (`v-model`), fitted to the screen and never stretched; a picture larger than the screen opens to its real size on a click and is dragged about. `caption`; Escape, the cross and a click on the ground close it
- **TaoIcon** — SVG icons (47 built in, your own via `registerTaoIcons`) or an icon font (see Icons below)

### Navigation

- **TaoLink** — `<NuxtLink>` in Nuxt, `<RouterLink>` with vue-router, otherwise a plain `<a>` — no extra setup. Underlined by default (in the light theme a link is the text colour, so the line is the only sign of it); `underline="hover"` for a link that is clear from its place, `"none"` for no line
- **TaoStretchedLink** — a `TaoLink` that makes a whole card or row one link while the buttons inside it still work: `tao-stretched` on the container, `tao-stretched-raise` on a control that must stay clickable by itself. The keyboard sees one link and its focus ring goes round the container (`--tao-stretched-radius`). Never put `filter` / `transform` on the link: the layer would shrink under the pointer and the cursor would flicker The text under the stretched layer cannot be selected with the mouse (lift what must be selectable with `tao-stretched-raise`), and the link is named only by what is written in it: for a card, point `aria-describedby` of the link at the description.
- **TaoBreadcrumb** — crumbs: the last item is the current page
- **TaoDropdownMenu** / **TaoMenu** — a menu from a plain data tree `items`: submenus, checkboxes, radios, separators, group labels, shortcuts to show, disabled items. Arrows, Home / End, type-ahead, `→` / `←` for submenus, Esc closes the top level first. `TaoMenu` is the panel itself, for your own shells (a menu bar, a context menu); its `anchor` is an element or a point `{ x, y }` of the screen (a menu at the pointer or at a drop point, no anchor element; `TaoPopover` takes the same `anchor`); flips at the viewport edge; `size` makes the button a compact square, `dots="horizontal"` lays the three dots down (⋯), `:tabbable="false"` takes it out of the Tab order `block` makes the button of `TaoDropdownMenu` fill its place and draw nothing of its own, for a trigger that is a whole chip of yours in `#button` (the project under the main action of TaoNav).
- **TaoMenubar** / **TaoContextMenu** — the menu bar of an editor and the menu on the right click, on `TaoMenu`. The bar is one tab stop (`role="menubar"`): `←` / `→` walk it, `↓` / Enter open, with a menu open `←` / `→` and the pointer move to the neighbour menu; an entry without `items` is a plain action. The context menu opens at the pointer (or at the element for the Menu key / Shift+F10) and wraps its content without a box of its own
- **TaoToolbar** / **TaoToolbarGroup** / **TaoToolbarSeparator** — a bar of tools (`role="toolbar"`): one tab stop, `←` / `→` (or `↑` / `↓` when `orientation="vertical"`) walk the items, Home / End; inside a `TaoSegmented` the arrows pick the option and go on from its edge. Groups are split by a thin line across the bar; `inset` puts a sunken pill behind a group. Toggles are `TaoButton` with `v-model:pressed`. `overflow` keeps the bar in one row: the groups that do not fit go, the last one first, under a «⋮» button that opens them in a panel (the same buttons, not copies); a `TaoToolbarGroup` with `pinned` stays
- **TaoScrollTop** — floating “back to top”: `solid` / `ghost` / `text` looks, `side`, a mouse-hover `label`. Appears on reverse scroll after `boundary`

### Feedback

- **toast()** — toasts from one object: `toast({ type: 'success', message: 'Saved' })`, or `toast.success('Saved')`; it gives back a handle (`id`, `dismiss()`)
- **confirm()** — overlay question from one object plus `await`: `await confirm({ title, message, tone: 'danger' })`. Not a toast — it waits for an answer and does not dismiss itself.
- **TaoHosts** — the one place where `toast()` and `confirm()` draw (= **TaoToastViewport** + **TaoConfirmHost**, which can stand alone); put it once into the root of the app

## Conventions

Visual tones: `success` | `danger` | `warning` | `info` | `neutral` (type `TaoTone`), always the `tone` prop: Button, Alert, Tag (`toast.danger()` for toasts). The accent is a tone too and the default one. A tone is a context class like a size: `.tao-tone-danger` on any element sets `--tao-tone`, `--tao-tone-on`, `--tao-tone-text`, … (see `styles/contexts/tone.css`). Unlike a size it does **not** inherit, so a button inside a red alert stays an accent button.
Stages describe a process, not a tone: `wait` / `work` / `ok` / `bad` (`danger` is accepted as `bad`).

Control sizes: `small` | `medium` | `large` (type `TaoSize`). One scale for Button, Input, InputNumber, Quantity, Textarea, Select, Combobox, Date, DateRange, Segmented, InputGroup and FormField — controls of one size line up in a row. Checkbox, Radio / RadioGroup and Switch scale the indicator (14 / 18 / 22px) and the label; Tag scales its height (18 / 20 / 24px); Tabs, Pagination buttons and List rows take the Button height; Table scales cell padding (`size="small"` for the dense one); FileDrop scales the zone and file rows; Slider scales the track and thumb.
Without `size` a control takes the size of its ancestors, `medium` at the root. Set it for a whole block with the class `tao-size-small` / `-medium` / `-large` on any element, or with `size` on `TaoFormField` / `TaoInputGroup`. An explicit `size` on a control wins.

```vue
<div class="tao-size-small">
  <TaoInput v-model="q" />
  <TaoButton>Find</TaoButton>
</div>
```

Content and layout keep their own scale and do not inherit: Avatar (24 / 32 / 48px), Divider `gap`, Loader / Icon / ScrollTop (pixels).
Container lives on another axis — width: `width="wide" | "slim" | "ultra-slim"`.

**Density** is the second axis of the controls, on top of the size: the class `tao-density-compact` / `-comfortable` / `-auto` on a container (or on `<html>`) changes the height and the padding of every size in it, not the font. `comfortable` gives 34 / 44 / 52px (touch-sized rows), `compact` 22 / 32 / 40px (dense tools and tables), `auto` is comfortable on a touch screen (`pointer: coarse`) and the default with a mouse. Select and Combobox carry it into their panels. Type `TaoDensity`; the steps are tokens `--tao-density-height-*` / `--tao-density-padding-x-*` / `-y-*`.

```html
<html class="tao-density-auto">
```

**Frames** are the third context, for the decorative frames of panels: `tao-frames-soft` on a container (or on `<html>`) lets the frames of `TaoAlert`, `TaoSpoiler`, `TaoTable`, `TaoList`, `TaoToolbar` and `TaoMenubar` go clear and holds the panel by its fill instead (an alert gets a little more tint); nothing moves, the 1px border stays in the box. `tao-frames-framed` puts them back inside a soft area, and `bordered` on a panel (`true` / `false`) overrides the context for that panel. The frame of a field, the focus ring and the lines between rows are not touched: they tell where a control is, and WCAG 1.4.11 asks 3:1 of them. Tokens `--tao-frame-alpha` / `--tao-frame-tint` / `--tao-frame-fill`.


Surfaces — what a panel is made of: `flat` fill (default), `grain` (static film grain), `glass` (translucent, blurs what is
behind). Use `surface` on TaoCard / TaoBlock or the class `tao-surface-grain` / `-glass` on any element — a game HUD, a
landing section, a sidebar. Tune the look once with theme tokens (`--tao-surface-grain-image` / `-size`, `--tao-glass-fill`
/ `-border` / `-blur`). A surface belongs to one element: nested panels do not inherit it. Glass needs something behind
it — keep it for things that float over content; over a flat background it is just a grey fill, over animation it is
re-blurred every frame. Toast and confirm are glass by default, tinted by their tone; `toast.defaults({ surface: 'flat' })`
and `confirm.defaults({ surface: 'flat' })` turn it off, `toast({ surface: 'flat' })` / `confirm({ surface: 'flat' })` do it for one. Without blur support or with
`prefers-reduced-transparency` glass falls back to a solid panel.

Font size scale (primitives): `xs` 12 … `xl` 18 for controls; `2xl` 24, `3xl` 32, `4xl` 36 for titles and prose.
There is no heading component — use `h1 { font-size: var(--tao-font-size-3xl) }`.

API rules — every component follows them:

- **Fields** take `v-model` and one contract (`FieldProps`): `id`, `name`, `invalid` (red frame), `disabled`, `size`, `required`, `autofocus`; the text fields, the number fields (`TaoQuantity`, `TaoDragNumber`, `TaoPresetInput`) and the ones that open something (`TaoSelect`, `TaoCombobox`, `TaoDate`, `TaoDateRange`, `TaoColorInput`) and `TaoTagInput` add `readOnly`. `TaoFileDrop` takes the contract too (`disabled` turns the zone off). A field that is not a native input (those, `TaoPinCode`, the sliders) submits its value through a hidden input, so `name` puts it into `FormData` and `required` holds the form back (the sliders take `id`, `required` and `autofocus` too; `TaoRadioGroup` and `TaoSegmented` take `required` (the native one on every radio) and `id`; `TaoChecklist` takes `name`, which sends every checked item under it, and `id`). Label, hint and error text come from `TaoFormField`.
- **Events**: `update:X` for v-model while a value is being edited, plus **`commit`** when the user finished the edit (a field loses the focus, Slider and Split on release, ±, Enter). A control that picks one of a few (a checkbox, tabs, a select) has `update:X` only: the pick is the end of the edit. There is no `change` of the kit's own (on a text field it is the native event, which still reaches the input; the same goes for `TaoCheckbox`, `TaoSwitch`, `TaoRadio`, `TaoRadioGroup`, `TaoSegmented` and `TaoFileDrop`, where a leftover `@change` runs with a DOM event instead of the value: use `v-model`). Other events are verbs in the present tense: `select` (the picked item, `item.id` is its id, as in a menu, a command list, a tree, a nav), `close` (always `close(reason)`: `escape`, `outside`, `button`, `select`, `tab`, `scroll`, `swipe`), `create`, `remove`. Every `defineEmits` is typed.
- **Texts**: visible ones are `*Text` (`clearText`, `successText`), screen-reader ones are `*Label` (`closeLabel`).
- **Lists**: a list is `items` and a row is `{ id, label }` (`TaoSelectItem`, `TaoTabItem`, a tree node, a menu item, a stage, a table column): `v-model` holds the `id`. One exception: `TaoPresetInput` has `options` with a `value`, a number the arrows step over.
- **Booleans** are adjectives without `is` / `has` / `as`: `closable`, `clickable`, `masked`, `newTab`. Layout axis is `direction: 'row' | 'column'`, not `vertical`.
- **Lengths** (`padding`, `radius`, `gap`, `maxHeight`): a number is pixels, a string goes to CSS as is (type `TaoLength`).

## Typography

An opt-in layer: the library never styles a bare `h1` or `p`. Put `.tao-prose` on a wrapper and the text inside gets
headings, paragraphs, lists, quotes, code, rules and links in the theme roles, spaced by proximity (a heading close to
its text, far from the block before). Every rule inside is `:where()`, so your CSS always wins.

```html
<article class="tao-prose">
  <h1>Title</h1>
  <p>Text with a <a href="/docs">link</a>.</p>
</article>

<h2 class="tao-heading-5">An h2 the size of level 5</h2>
```

The heading scale comes from two numbers: `--tao-text-base` (16px, the text and h6) and `--tao-text-ratio` (1.25), each
level up one more step: 16 / 20 / 25 / 31 / 39 / 49. Set the ratio on `:root` or on one wrapper (1.2 calmer, 1.333
bolder) and the scale under it follows; h1 and h2 shrink on a narrow screen, never below h3 / h4. The steps are tokens
`--tao-heading-1…6` for your own rules. `.tao-heading-1…6` gives the look of a level to any tag: the tag says what it is,
the class how big.

### For AI assistants

The package ships a skill, `skills/taoui/SKILL.md` with `references/components.md` and `references/patterns.md`: the setup, the rules (roles not colours, contexts not props), every component and its props, what to use when (the accent budget, a toolbar, a form footer, controls side by side, a destructive action: a do and a don't each), and the mistakes people make. Point your assistant at it; for Claude Code, copy `node_modules/@1337exp/taoui/skills/taoui` into your project's `.claude/skills/`. The component reference is generated from the showcase prop tables (`npm run skill`), and a test keeps the skill naming every component.

## Icons

The library ships **47 SVG icons** (check, close, plus, minus, chevrons, arrows, sort, search, eye, more, grip, play, pause,
skip-back, copy, calendar, info, help, alert, circles, folder, file, alignment, pipette, and the app actions settings, edit, trash, bell, tag,
repeat, undo, redo, sun, moon, monitor). They draw on `currentColor`, so an icon takes the text colour and the
font size, and live under the reserved prefix `tao-`: `<TaoIcon name="tao-check" />`, the list is `taoIconNames`.

```vue
<TaoIcon name="tao-check" />            <!-- built-in -->
<TaoIcon name="rocket" />               <!-- registered with registerTaoIcons, or `icon-rocket` of your own font -->
<TaoButton icon="tao-plus">Add</TaoButton>
<TaoButton icon="tao-close" aria-label="Close" />   <!-- only an icon: a square, aria-label is required -->
```

```ts
registerTaoIcons({ rocket: { body: '<path d="M12 3l4 8-4 10-4-10z"/>' } }); // 24x24 grid unless you pass viewBox
```

A name without the `tao-` prefix is looked up among the icons you registered, and then rendered as the class
`icon-<name>` for an external icon font (IcoMoon / Fontello and the like) that the host app connects itself. All
built-in parts (close buttons, steppers, pagination arrows, toasts…) use the built-in icons and their `#…-icon` slots
let you replace them with anything.

## Install

```bash
npm install @1337exp/taoui
```

Requires Vue 3.5+ (the kit uses `useId`). The package is **ESM-only** (Vite, Nuxt 3, webpack 5 and Node 18+ with `import` all work; a plain `require('@1337exp/taoui')` does not: use `import()`).

### Browser support

The kit is built for the browsers of the last two years: **Chrome / Edge 130, Safari 18, Firefox 132** (November 2024 and later).
That floor is what lets 6.0 lean on the platform instead of on its own code: `@layer`, `inert`, `round()`, native CSS
nesting, `color-mix()`, relative colours (`oklch(from …)`), `light-dark()`, container queries and registered custom properties (`@property`).
Anchor positioning and `field-sizing` are not in the floor yet (Safari and Firefox) and the kit does not use them.
On an older browser a registered property is what keeps a tone (`.tao-tone-*`) and a surface from leaking into the children, so without it a
Button inside a red Alert may turn red; the rest is not promised. The same list is the `browserslist` field of the package and the build target.

From a local folder:

```bash
npm install ../path-to-tao-ui
```

## Usage

### Vue 3

Import the core stylesheet once (tokens, themes, contexts, typography), then import the components you use. **The CSS of a component
comes with the component**: an app that imports `{ TaoButton }` ships the button and its CSS, not the whole kit (about 38 KB of CSS, 7 KB
gzipped, for one component, against 244 KB for everything).

```javascript
// main.js
import { createApp } from 'vue'
import App from './App.vue'
import '@1337exp/taoui/styles.css'      // the core, once

createApp(App).mount('#app')
```

```vue
<script setup>
import { TaoButton, TaoInput } from '@1337exp/taoui'   // each brings its own CSS
</script>
```

### Global registration (optional)

If you want every `Tao*` tag available without importing it, install the plugin from its own entry. This is the price of global
registration: **the whole kit and all its CSS** go into the bundle (about 409 KB of JS and 244 KB of CSS before gzip), so prefer the
named imports above.

```javascript
import TaoUI from '@1337exp/taoui/plugin'
app.use(TaoUI)
```

### Nuxt 3

Import the core stylesheet in `app.vue` or a layout, and import the components you use. For global registration create
`plugins/tao-ui.ts`:

```typescript
import { defineNuxtPlugin } from '#app'
import TaoUI from '@1337exp/taoui/plugin'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(TaoUI)
})
```

```vue
<script setup>
import '@1337exp/taoui/styles.css'
</script>
```

### Language

Built-in texts (placeholders, “Clear”, aria labels, dates) are English by default. Russian ships with the library:

```javascript
import { setTaoLocale, localeRu } from '@1337exp/taoui'

setTaoLocale(localeRu)
```

Change single texts — the rest stays from the default:

```javascript
setTaoLocale({ select: { placeholder: 'Pick one' } })
```

On the server (Nuxt, SSR) the process is shared by every request, so give the language to the app instead:
`app.use(TaoUI, { locale: localeRu })` with the plugin from `@1337exp/taoui/plugin`.

Another language: copy `localeEn` (or `localeRu`), translate, pass it the same way (type `TaoLocale`). Keys repeat prop names —
`locale.select.placeholder` is the default of TaoSelect `placeholder`, and a prop passed by hand always wins.

Switch the language at any moment — from your settings, a language picker, a route. Components already on the page
update at once, without a reload and without losing what users typed:

```javascript
import { setTaoLocale, localeEn, localeRu } from '@1337exp/taoui'

function onLanguageChange(lang) {
  setTaoLocale(lang === 'ru' ? localeRu : localeEn)
}
```

Without the plugin (individual components) `setTaoLocale()` is the only call you need.

Your own component (or a package on top of TaoUI) can follow the same language: `useTaoLocale()` in `setup` returns a computed locale, the one given above by `provideTaoLocale` (so the language of `createKitPrefs` on the server too), else the global one. Pick your texts by its `code`; it updates when the language switches:

```javascript
import { useTaoLocale } from '@1337exp/taoui'

const locale = useTaoLocale()
const saveText = computed(() => (locale.value.code.startsWith('ru') ? 'Сохранить' : 'Save'))
```

`taoLocale()` answers only with the global language, so a block with its own language and a page rendered on the server would not be seen by it.

Scrollbars are thin (6px) with a quiet neutral thumb. To change them (`--tao-scrollbar-thumb: var(--tao-color-accent)` brings back the accent of the versions before 6.13.0), set `--tao-scrollbar-size`, `--tao-scrollbar-thumb`, `--tao-scrollbar-track` (and `--tao-scrollbar-width` for Firefox) on the page or on a block; the class `tao-native-scrollbars` on `<html>` or on a block gives the browser's own back. A panel with sliders is in the showcase, under «Layers and theming».

Which language to start with: `detectTaoLanguage(['en', 'ru'])` answers with the one of your languages that the browser prefers (`ru-RU` fits `ru`), for example `saved ?? detectTaoLanguage(['en', 'ru'])`; on a server pass the wishes of the request: `{ requested: parseAcceptLanguage(header) }`.

A text that depends on a number may be plural forms (`{ one, few, many, other }`, chosen by the plural rules of the locale `code`); a plain string still works and is the same for every number.

### Upgrading to 6.0

6.0 has no backward compatibility and no shims: the steps and every rename are in the top section of [CHANGELOG.md](CHANGELOG.md) ("How to update from 5.x"). [MIGRATION-5.md](MIGRATION-5.md) is the older table for 4 → 5.

### Upgrading from 3.x

4.0 changes one default: the built-in texts are now English (they were Russian). To stay on Russian, pass the locale
once — `setTaoLocale(localeRu)`, or `app.use(TaoUI, { locale: localeRu })` with the plugin from `@1337exp/taoui/plugin` (on the server). The date helpers and
the date components follow the locale and default to `en-US` as well.

### Upgrading from 1.x

See the 2.0.0 entry of [CHANGELOG.md](CHANGELOG.md) for what broke. Old names were removed in 5.0.

### Individual components

```vue
<script setup>
import { TaoButton, TaoFormField, TaoInput, TaoModal } from '@1337exp/taoui'
import '@1337exp/taoui/styles.css'
</script>

<template>
  <TaoButton variant="primary">Press me</TaoButton>
  <TaoFormField label="Your text">
    <TaoInput v-model="text" />
  </TaoFormField>
  <TaoModal v-model="isOpen" title="Title">
    Modal body
  </TaoModal>
</template>
```

## Split

`TaoSplit` is two panes and a gutter. It is not `TaoDivider` (a line) and not an n-pane layout: three columns are two nested splits.

`direction` matches Flex: `row` (start | end) or `column` (start above end). Slots are `#start` / `#end`.

`v-model` is the start pane size. `unit` is `%` (default — the ratio survives a container resize) or `px` (a sidebar; the end pane takes the rest). With `px`, pass an explicit size — the default `50` is 50px. `min` / `max` apply to start; `min-end` is the other pane's floor; all three use the same unit. `resizable="false"` keeps the gutter but locks it.

The split fills the parent (`width` / `height: 100%`). Give the parent a bounded size on the split axis — a `column` split without a height has no `%` to compute. Panes use `min-width` / `min-height: 0` and `overflow: hidden`, so content cannot block shrinking. Scroll belongs on an inner wrapper (`overflow: auto; height: 100%; min-height: 0`). A nested `TaoSplit` as a direct child of a pane stretches on its own.

```vue
<TaoSplit v-model="side" unit="px" :min="160" :max="480" :min-end="240">
  <template #start>Nav</template>
  <template #end>Main</template>
</TaoSplit>
```

## Toast

One object, shown at once. It gives back a handle: `{ id, dismiss() }`.

```javascript
import { toast } from '@1337exp/taoui'

toast({ type: 'success', message: 'Saved' })
toast({ type: 'danger', title: 'Network', timeout: 5000, message: 'No connection' })
toast.success('Saved')
toast.warning('Draft', { timeout: 1000 })
```

Default position is `topCenter`. Globally:

```javascript
toast.defaults({ position: 'bottomRight' })
toast.info('Here', { position: 'topLeft' }) // one toast elsewhere
```

A toast is **swiped away towards its nearest edge** with a finger or a mouse (handy on a phone): a top one goes up, a bottom one down, a corner one also sideways towards its side, and a centred one up or down only, because a sideways swipe on a narrow screen starts next to the edge, where the phone's «back» gesture is. It follows the finger and goes when carried half of the way or flung hard (quick and a fifth of the way at least), otherwise it comes back, so it can be carried about and let go; the time stands while it is in the hand. It does not start from a button, a link or a field, nor from the strip at the edge of a touch screen, and a move along an axis it does not go on stays with the page. `swipeDirections: ['left', 'right']` (or `['up']`…) sets the ways for one toast or, in `toast.defaults`, for all. `swipeToClose: false` keeps a toast, `toast.defaults({ swipeToClose: false })` keeps all of them (the cross stays as it was, so the keyboard has its way).

There is no overlay `question` in this kit — that is confirm, not toast. Buttons on a toast, if needed:

```javascript
toast.info('Delete the file?', { actions: [{ label: 'Delete', onClick: onRemove }] })
```

Work in progress: a spinner while it runs, then the result in the same place.

```javascript
toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: (e) => `Not saved: ${e.message}` })

// by hand: the same id and `replace` take its place
const sync = toast({ id: 'sync', loading: true, message: 'Syncing…' })
toast.success('Synced', { id: 'sync', replace: true })
sync.dismiss() // or close it by hand
```

`toast()` and `confirm()` draw in **`<TaoHosts />`**: put it once into the root of the app (`TaoShell` has it inside). It stands in the tree of your app, so it reads the locale you give with `provideTaoLocale` (the cross and the OK / Cancel buttons follow it; `toast.defaults({ closeLabel })` and `confirm.defaults({ ok, cancel })` set your own text) and sees your plugins. A second `<TaoHosts />` draws nothing, so a toast is never on the screen twice. Without a host nothing is shown and a dev warning says so; a toast shown before the host is mounted waits and appears with it. On the server both calls do nothing (`confirm()` answers `false`).

```vue
<TaoHosts />
```

## Confirm

An overlay question in the center of the screen. This is not a toast: no progress bar, no auto-close, `await`, Esc and overlay click = cancel.

```javascript
import { confirm } from '@1337exp/taoui'

if (await confirm({ title: 'Delete the file?', message: 'This cannot be undone', tone: 'danger' })) {
  remove()
}

const ok = await confirm('Leave without saving?', {
  ok: 'Leave',
  cancel: 'Stay',
})
```

Queue: a second `confirm()` while the first is open will wait. Default labels are “OK” / “Cancel”:

```javascript
confirm.defaults({ ok: 'Yes', cancel: 'No' })
```

## Forms

`TaoFormField` attaches a shared label / hint / error and forwards `id` to the nested control.

```vue
<TaoFormField label="City" hint="Optional">
  <TaoSelect v-model="city" :items="cities" />
</TaoFormField>

<TaoSwitch v-model="dark" label="Dark theme" />

<TaoRadioGroup v-model="plan" legend="Plan">
  <TaoRadio value="free" label="Free" />
  <TaoRadio value="pro" label="Pro" />
</TaoRadioGroup>

<TaoSegmented v-model="period" legend="Period">
  <TaoSegmentedOption value="week">Week</TaoSegmentedOption>
  <TaoSegmentedOption value="month">Month</TaoSegmentedOption>
  <TaoSegmentedOption value="year">Year</TaoSegmentedOption>
</TaoSegmented>

<TaoAlert tone="warning" title="Draft">Save before you leave.</TaoAlert>
```

`TaoSegmented` is a short exclusive choice with every option visible. It is not page navigation — that is `TaoTabs`. Longer labels or more than 5–6 items belong in `TaoRadioGroup` or `TaoSelect`.

`TaoSelect` opens from the keyboard (arrows, Enter, Esc); the list flips at the viewport edge. Delete or “Clear” at the bottom of the list resets the value to `null`.

When `null` is not a valid value (a grid step, a sort order), pass `:clearable="false"`: the clear row and the Delete / Backspace shortcut disappear. The clear row label is `clear-text`; for an icon or any markup use the `#clear` slot. `size` is `small` / `medium` / `large` (inherited from ancestors when not set) and also scales the open list.

```vue
<TaoSelect v-model="step" :items="steps" size="small" :clearable="false" />

<TaoSelect v-model="city" :items="cities">
  <template #clear><TaoIcon name="close" /> Reset</template>
</TaoSelect>
```

`TaoCombobox` is the same menu with a field. Typing filters options. `allow-create` writes the typed string into `v-model` when there is no exact match. The list does not mutate itself: listen to `create` and append an option from the parent.

Label, hint and error text always come from `TaoFormField`. `TaoFormField` also wraps `TaoTextarea`, `TaoCheckbox`, `TaoSwitch`, `TaoRadioGroup`, and `TaoSegmented` — id, hint, and error are forwarded for you.

`TaoTag` can be a chip: `#prefix` on the left (usually `TaoAvatar`), `closable` draws a cross and emits `close`. The close click does not bubble. `flat` drops the border and keeps the fill.

```vue
<TaoTag tone="neutral" closable @close="remove">
  <template #prefix>
    <TaoAvatar name="Anna Kozlova" size="small" />
  </template>
  Anna Kozlova
</TaoTag>
```

## Table and pagination

The table renders what you pass in: it does not slice or sort the data. That works for both server-side and client-side paging — the page is cut outside.

```vue
<TaoTable
  :columns="columns"
  :rows="pageRows"
  v-model:sort="sort"
  empty-text="No records yet"
>
  <template #cell-status="{ row }">
    <TaoTag :tone="row.status === 'active' ? 'success' : 'neutral'">
      {{ row.status }}
    </TaoTag>
  </template>
</TaoTable>

<TaoPagination v-model:page="page" :total="rows.length" :page-size="8" />
```

```javascript
const columns = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'city', label: 'City' },
  { id: 'status', label: 'Status' },
]
```

The `cell-<id>` slot replaces a cell. `loading` shows an overlay; an empty list shows text or the `#empty` slot. Clicking a `sortable` header cycles `asc → desc → off`.

## Empty states and loading

```vue
<TaoEmpty title="Nothing found">
  Change the filter or reset search.
  <template #action>
    <TaoButton variant="secondary">Reset</TaoButton>
  </template>
</TaoEmpty>

<TaoSkeleton variant="title" />
<TaoSkeleton :lines="3" />
<TaoSkeleton variant="circle" />

<TaoStages :items="[
  { id: 'pay', label: 'Payment', status: 'ok' },
  { id: 'pack', label: 'Packing', status: 'work' },
  { id: 'ship', label: 'Shipping', status: 'wait' },
]" />

<TaoList>
  <TaoListItem
    title="Ann Kozlova"
    description="Design · Moscow"
    clickable
    :selected="picked === 'ann'"
    @click="picked = 'ann'"
  >
    <template #prefix>
      <TaoAvatar name="Ann Kozlova" size="small" />
    </template>
  </TaoListItem>
</TaoList>
```

```vue
<TaoInput v-model="q" placeholder="Search…">
  <template #prefix>⌕</template>
</TaoInput>

<TaoInputGroup>
  <template #before>https://</template>
  <TaoInput v-model="host" placeholder="example.com" />
  <template #after>
    <TaoButton>Check</TaoButton>
  </template>
</TaoInputGroup>

<form @submit.prevent="onSave">
  <TaoFormField label="Email">
    <TaoInput v-model="email" type="email" />
  </TaoFormField>
  <TaoButton type="submit">Save</TaoButton>
</form>

<TaoFormField label="Quantity">
  <TaoInputNumber v-model="qty" :min="1" :max="99" />
</TaoFormField>

<TaoQuantity v-model="qty" :max="12" @remove="onRemove" />

<TaoFormField label="Delivery day" hint="The model is always YYYY-MM-DD">
  <TaoDate v-model="day" min="2026-09-01" max="2026-09-30" />
</TaoFormField>

<TaoFormField label="Stay">
  <TaoDateRange v-model="stay" min="2026-09-01" max="2026-09-30" />
</TaoFormField>

<TaoCounter :value="score" :max-digits="6" />

<TaoCarousel :autoplay="4000" loop indicator="bars">
  <article v-for="item in banners" :key="item.id" class="hero">
    <strong>{{ item.title }}</strong>
    <span>{{ item.text }}</span>
  </article>
</TaoCarousel>
<TaoCarousel :peek="72" :controls="false" indicator="dots">…</TaoCarousel>
<TaoCarousel v-model="slide" centered :per-view="3" :peek="40" indicator="dots">…</TaoCarousel>
<TaoCarousel v-model="slide" centered loop :per-view="3" :peek="40" indicator="dots">…</TaoCarousel>
<TaoCarousel v-model="slide" :per-view="5" :peek="28">
  <template #prev></template>
  <template #next="{ go, disabled }">
    <button type="button" :disabled="disabled" @click="go">next</button>
  </template>
  <article v-for="item in products" :key="item.id">…</article>
</TaoCarousel>
```

`TaoDrawer` is a side sheet, not a centered modal:

```vue
<TaoDrawer v-model="open" title="Filters">
  ...
</TaoDrawer>
```

## Preferences of a product

Every product sets up the same three things: the mode of the page, the palette and the language of the kit's texts. `createKitPrefs` does it in one call: it reads what was saved, puts it on the page (`data-tao-mode`, `data-tao-theme`, `lang`, `setTaoLocale`), follows the operating system while the mode is `system`, and saves every change.

```ts
import { createKitPrefs } from '@1337exp/taoui'

const prefs = createKitPrefs({ key: 'myapp' }) // saved as myapp.mode, myapp.palette, myapp.locale
// prefs.mode ('light' | 'dark' | 'system'), prefs.palette, prefs.locale are refs; prefs.resolvedMode is light or dark
```

```vue
<TaoThemeToggle v-model="prefs.mode" system :apply="false" />
<TaoLanguageSwitch v-model="prefs.locale" :languages="['en', 'ru']" />
```

Options: `mode` (the default, `system`), `palette`, `locale` (else the browser's among `locales`), `locales` (code → locale, `en` and `ru` by default: give your own for more), `storage` (`localStorage`; `null` saves nothing), `root` (`<html>`). A storage that refuses (a private window) is a page that saves nothing, not a crash. `prefs.dispose()` stops it.

**Server rendering (Nuxt, Vite SSR).** Pass `deferred: true` when the app is rendered on the server and hydrates: the first state is then the options only (the same on the server and in the browser, so the markup matches), what was saved and the mode of the system are read once the page is mounted (`prefs.restore()`, called from `onMounted` for you when `createKitPrefs` runs in a component), and nothing is saved before that, so the defaults never overwrite what the person picked. On the server the language goes to the tree of the request by `provide` (never into the global locale, which every request shares). Without `deferred` it reads everything at once, which is right for a page that is not rendered on the server: the right theme is on `<html>` before the first paint.

## Design tokens and theming

Library styles are layers. Components **never** touch raw colors or sizes: they read semantic roles, and
the contexts built on them (size, tone, surface). That is the theming mechanism: override 20–30 variables
and every component follows, with no edits inside the components themselves.

```
tokens/primitives.css → tokens/semantic.css → themes/*.css → contexts/*.css → base.css
  raw colors, scales    radii, shadows,       colour roles     size, tone,       reset
  leave them alone      type, motion          per theme        surface classes
```

### Cascade layers: your CSS wins

The kit's CSS lives in the layers `tao.tokens`, `tao.themes`, `tao.base`, `tao.typography`, `tao.contexts`, `tao.components` (the last is the strongest), and the order is written at the top of every file, so it is the same whichever file the browser meets first. **The CSS of your app is in no layer, and a rule outside of the layers beats every rule inside them whatever its specificity**: `.my-nav .tao-nav__item { ... }` is enough, with no `!important`, no `:deep`, no doubled class. A custom property you set on `:root` beats the kit's the same way.

One thing to know: it works against you for a global rule on an element (`h2 { font-size: 24px }`, `a { color: red }`, `* { margin: 0 }`), which now beats the kit's own class rules too. Put such rules into a layer of yours that sits under the kit, before the kit's CSS is imported:

```css
@layer reset, tao;               /* first: your reset is weaker than the kit */
@import '@1337exp/taoui/styles.css';
@layer reset { h2 { margin: 0 } }
```

With **Tailwind v4** declare the whole order once, before both imports, or its preflight (the `base` layer) would be appended after the kit and beat its component rules: `@layer theme, base, tao, components, utilities;`. The kit stays under your utilities and over Tailwind's reset.

The palette files (`@1337exp/taoui/styles/palettes/*.css`) are not in a layer on purpose: a palette must beat the theme. The raw token files imported one by one are not in layers either.

### Radius: one knob, whole pixels

`--tao-radius-base` (10px) is the roundness of a product: 6px is sharper, 14px softer. The steps `--tao-radius-sm / -md / -lg / -xl` (6 / 10 / 14 / 18 at 10px) are a 4px ladder around it (-4, 0, +4, +8, never below 0: 12 / 16 / 20 / 24 at 16px) and snapped to a whole pixel with `round()`: a corner on a fractional pixel is painted with a soft, flickering edge. Set the base on `:root` (a custom property is computed where it is declared, so a base on a subtree does not reach the steps). Any radius you derive yourself from a token: `round(calc(var(--tao-radius-control) * 0.6), 1px)`.

### Layers

| File (in `src/styles/`) | Role | Touch it? |
|---|---|---|
| `tokens/primitives.css` | Raw palette, space / radius / shadow scales (`--tao-orange-400`, `--tao-space-3`…) | Usually no |
| `tokens/semantic.css` | Theme-independent roles: radii, shadows, type, motion | Rarely |
| `themes/dark.css` | The colour roles of the default (dark) theme: `--tao-color-accent`, `--tao-color-surface`, … | **Yes — this is the theming API** |
| `themes/light.css` | The same roles under `[data-tao-mode="light"]` (or the old `[data-tao-theme="light"]`) | Yes, as a sample |
| `contexts/size.css`, `tone.css`, `surface.css`, `frames.css` | `.tao-size-*` and `.tao-density-*`, `.tao-tone-*`, `.tao-surface-*`, `.tao-frames-*`: what a control reads to know its size, colour, material and how loud its frames are | Rarely |
| `base.css` | Global reset (scrollbar, links, box-sizing) | Rarely |

Everything comes in through `@1337exp/taoui/styles.css` (dark and light both: light turns on with `data-tao-mode="light"`).
A tap on a phone paints no system flash over a link or a button: `--tao-tap-highlight` is `transparent` on `<html>`; a colour there brings a flash of your own back.
The raw files are importable as `@1337exp/taoui/styles/tokens/primitives.css` and so on.

### Your own theme

A theme is just semantic tokens under your selector.
Nothing in the components needs to change:

```css
/* my-brand-theme.css */
[data-tao-theme="my-brand"] {
    --tao-color-accent: #6c5ce7;
    --tao-color-accent-hover: #5a4bd1;
    --tao-color-bg: #0f0f1a;
    --tao-color-surface: #0f0f1a;
    --tao-color-surface-raised: #1a1a2e;
    --tao-color-text: #d6d6e8;
    --tao-color-text-strong: #ffffff;
    /* remaining roles: see themes/dark.css */
}
```

```vue
<!-- app.vue -->
<template>
  <div data-tao-theme="my-brand">
    <NuxtPage />
  </div>
</template>
```

Or switch the theme on `<html>` so modals/tooltips teleported to `body` pick it up:

```javascript
document.documentElement.setAttribute('data-tao-theme', 'light')
```

### Token groups

- `--tao-color-accent*` — brand/accent (primary buttons, active tabs, links)
- `--tao-color-on-accent` — text on the accent
- `--tao-color-selection`, `--tao-color-selection-text` — text selection (`::selection`)
- `--tao-color-surface*` — container backgrounds (default / raised / sunken / hover)
- `--tao-color-border*` — borders
- `--tao-color-text*` — text (default / strong / subtle / muted / disabled)
- `--tao-color-danger*`, `--tao-color-success*`, `--tao-color-warning*`, `--tao-color-info*` — status colors
- `--tao-color-input-*` — fields, because input bg/text often differs from surface/text
- `--tao-radius-control`, `--tao-radius-panel` — radii (small controls vs large panels; 10px and 18px, counted from `--tao-radius-base`, from the scale `--tao-radius-sm` / `-md` / `-lg` / `-xl` = 6 / 10 / 14 / 18px)
- `--tao-shadow-panel`, `--tao-shadow-overlay` — shadows
- `--tao-font-size-*` — type scale in `primitives.css`: `xs`–`xl` controls, `2xl`–`4xl` titles / prose
- `--tao-control-height-*` (26 / 36 / 44px), `--tao-control-padding-x-*`, `--tao-control-padding-y-*`, `--tao-control-font-size-*`, `--tao-control-font-size-secondary-*`, `--tao-button-padding-x-*`, `--tao-indicator-size-*`, `--tao-tag-height-*` / `-padding-x-*` / `-font-size-*` — the size scale in `primitives.css`. Components read the current values from `contexts/size.css`: `--tao-control-height`, `--tao-control-padding-x` / `-y`, `--tao-control-font-size`, `--tao-control-font-size-secondary`, `--tao-button-padding-x`, `--tao-indicator-size`, `--tao-tag-height` / `-padding-x` / `-font-size`. Use them in your own controls to match the size around them.

The full list of colour roles lives in `src/styles/themes/dark.css` — the file worth opening
to see the whole theming API.

### Palettes

A palette is four colours, from the darkest to the lightest: a whole set of roles comes out, for a dark and a light mode.
Seven are ready (`sunset`, `marple`, `violet-dusk`, `ocean-blue`, `pinheiro`, `tokyo-night`, `lagoon`; the list is `taoPalettes`).

```javascript
import '@1337exp/taoui/styles.css'
import '@1337exp/taoui/palettes.css'          // all of them, or '@1337exp/taoui/styles/palettes/sunset.css' for one
```

```html
<html data-tao-theme="sunset">                            <!-- dark -->
<html data-tao-theme="sunset" data-tao-mode="light">      <!-- its light twin -->
```

`data-tao-mode="light" | "dark"` also works on its own, with the default colours; `data-tao-theme="light"` is the old spelling of the same.
Put it on `<html>` (so modals and tooltips teleported to `body` follow) or on any element for a part of the page. A palette on a section keeps the mode of the page (light page, light palette); give the section its own `data-tao-mode` to make it differ.

What a palette decides, so you do not have to:

- **The accent** is the stop whose lightness suits the mode (name it with `accent: 1` when the automatic choice is not the one you meant), moved along lightness only until it is seen on the page (3:1), carries a readable text (4.5:1) and reads as text itself (`--tao-color-accent-text`, 4.5:1).
- **The page and the surfaces** are a very dark (or very light) tint of the palette's deepest hue.
- **The statuses** (`danger`, `warning`, `success`, `info`) keep their recognisable hue sector but share the lightness and the chroma of the palette, and a status that would be mistaken for the accent is pushed away (a palette may name its own colour: `status: { success: '#7fbf2f' }`). Every status keeps 4.5:1 for its text, as a fill and as text.
- **`--tao-color-accent-2`, `--tao-glow`, `--tao-gradient`, `--tao-bg-atmosphere`:** the second accent, the glow colour, a gradient through the four stops, and the soft glow behind the page (`class="tao-atmosphere"` on `<body>` or the app root paints it; a static layer, no blur).

The contrast is not a promise in the README: `tests/palette.test.ts` holds every palette in both modes to these numbers.

A palette of your own, at run time (a theme editor, a colour the user picked):

```javascript
import { applyTaoPalette } from '@1337exp/taoui'

const stop = applyTaoPalette({ name: 'mine', label: 'Mine', stops: ['#102030', '#306090', '#60c0f0', '#e0f4ff'] }, 'dark')
stop()   // takes it off again; a third argument puts it on one element instead of the page
```

or as a file: `taoPaletteCss(def)` returns the CSS the preset files are made of. To add a preset to the library, add it to `src/palettes.ts` and run `npm run palettes`.

#### Contrast: WCAG 2 and APCA

Two questions are asked of every colour pair, and they are answered by two different models.

**Is it allowed?** WCAG 2 contrast ratio: `(L1 + 0.05) / (L2 + 0.05)` of the relative luminances, from 1 to 21. It is the
legal standard (and the one accessibility audits check), so every number the palettes promise is a WCAG 2 ratio: 4.5:1
for text, 3:1 for a fill seen on the page. `contrastRatio(a, b)` computes it.

**Which reads better?** WCAG 2 has a known blind spot: it treats light and dark the same way, and on mid-tone colours it
overrates black. On the green `#2ea85c` it says black 6.4:1 against white 3.1:1, while the eye clearly reads white better.
APCA (Accessible Perceptual Contrast Algorithm, the model behind the WCAG 3 draft) follows how we see: it knows that
light text on a dark background and dark text on a light one are not symmetric, and that thin text needs more. It gives
a lightness contrast **Lc** from about −108 to 106 (the sign is the polarity: negative is light text on dark); about 75 is
body text, 60 a label, 45 a large heading. `apcaContrast(text, background)` computes it.

| On `#2ea85c` | WCAG 2 | APCA Lc |
|---|---|---|
| black text | **6.4 : 1** | 47 |
| white text | 3.1 : 1 | **62** |

So the palettes use both, each for what it is good at:

1. **The polarity by APCA.** In light mode the label on a fill (the accent, a status) is the colour APCA reads better;
   on mid-tones that is white.
2. **The numbers by WCAG 2.** The fill is then moved along lightness until that label reaches 4.5:1, so a white label
   on a mid-tone gets a slightly deeper fill, never a weaker label.
3. **Dark mode keeps a dark label.** There the fills are light on purpose (to be seen on a dark page), and a light fill
   carries dark text in both models.

The checks are in `tests/palette.test.ts`: every palette, both modes, every fill. If you build your own colours, the two
functions are exported, use them the same way: APCA to choose, WCAG 2 to promise.

### A theme from scratch, without primitives

```javascript
import '@1337exp/taoui/styles/tokens/primitives.css'   // keep the scales if you want
import '@1337exp/taoui/styles/tokens/semantic.css'     // radii, shadows, type, motion
import './my-colour-roles.css'                         // your colour roles instead of themes/dark.css
import '@1337exp/taoui/styles/contexts/size.css'       // the contexts the components read
import '@1337exp/taoui/styles/contexts/tone.css'
import '@1337exp/taoui/styles/contexts/surface.css'
import '@1337exp/taoui/styles/base.css'
```

## Showcase

Every component with live examples, prop tables and copy-ready snippets. Language (EN / RU) and theme (dark / light) switch in the header.

```bash
cd showcase
npm install
npm run dev        # or, from the repo root: npm run showcase
```

The showcase points at `src/` directly, so component edits show up without
`npm run build`. `npm run showcase:build` produces a static site with relative
paths, ready to drop into any folder (for example `/sandbox/taoui/`).

Screenshots and clips in this README come from the showcase: see [docs/media](docs/media/README.md).

## Development

```bash
# Build the library
npm run build

# Watch mode
npm run dev

# Type check
npm run type-check

# Tests (Vitest)
npm test
```

## Publishing to npm

Only `dist/` (the built library) and `src/styles/` (raw tokens, so you can
import `tokens/primitives.css` on its own for a custom theme) are published, plus
`README.md`, `LICENSE`, `CHANGELOG.md` and `MIGRATION-5.md`.
Component sources (`src/components/*.vue`), build configs, and `showcase/`
stay in the repo — clone it to get them.

`npm publish` **itself** runs the type check, the tests and a full rebuild first
(`prepublishOnly` in `package.json`), so a stale or missing `dist/` cannot
reach the registry. You do not need to build by hand before `npm publish`.

See what would go into the tarball, without publishing, and check the package the way a consumer meets it
(`publint` for the manifest, `attw` for the type resolution):

```bash
npm pack --dry-run
npm run lint:package
npm run smoke      # installs the packed tarball into a clean Vite project and builds it
```

Keep the publish token out of the repository: reference it from `.npmrc` as
`//registry.npmjs.org/:_authToken=${NPM_TOKEN}` and set `NPM_TOKEN` in your shell.
`.npmrc` is git-ignored either way.

## Contributing

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
Security reports: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 1337exp
