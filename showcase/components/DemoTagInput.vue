<script setup>
import { ref } from 'vue'
import { TaoFormField, TaoTagInput } from '@1337exp/taoui'
import ShowcaseSection from './ShowcaseSection.vue'
import { tr } from '../i18n.js'
import Tr from './Tr.vue'
import { propTables } from '../propTables.js'

defineOptions({ name: 'DemoTagInput' })

// the other names of a race: what it calls itself and what the neighbours call it
// другие имена расы: самоназвание и как её зовут соседи
const names = ref(['Quendi', 'Eldar'])
const labels = ref([])
const genres = ['Fantasy', 'Science fiction', 'Horror', 'Mystery', 'Romance', 'Historical', 'Adventure', 'Thriller']
const picked = ref(['Fantasy'])
const small = ref(['draft', 'chapter 3'])
const large = ref(['hero', 'villain'])
</script>

<template>
  <ShowcaseSection id="tag-input" :tables="propTables['tag-input']">
    <h2>TaoTagInput</h2>
    <Tr>
      <template #en>
        <p>
          A field where typed words become tags: <b>Enter</b>, a comma and leaving the field turn the text into a
          <code>TaoTag</code> inside the field. A paste is parted by commas and line breaks, so a column copied from a
          table becomes a row of tags. The spaces at the ends are trimmed, the empty ones and the repeats (case ignored) are
          left out; a repeat makes the tag that is already there nod. Tags that do not fit wrap onto the next line.
        </p>
        <p>
          Keys: <kbd>Backspace</kbd> in an empty input selects the last tag, the next one removes it; <kbd>←</kbd>
          <kbd>→</kbd> walk the tags, <kbd>Delete</kbd> removes the selected one, <kbd>Esc</kbd> lets it go. The crosses are
          not tab stops: <kbd>Tab</kbd> leaves the field at once. A screen reader hears what was added, removed or selected,
          in the language of the locale.
        </p>
      </template>
      <template #ru>
        <p>
          Поле, где набранные слова становятся метками: <b>Enter</b>, запятая и уход из поля превращают текст в
          <code>TaoTag</code> внутри поля. Вставка делится по запятым и переносам строк, так что столбец из таблицы
          становится рядом меток. Пробелы по краям обрезаются, пустые и повторы (без учёта регистра) не добавляются; на
          повтор уже стоящая метка «кивает». Метки, которые не помещаются, переносятся на новую строку.
        </p>
        <p>
          Клавиши: <kbd>Backspace</kbd> в пустом поле выделяет последнюю метку, следующий её убирает; <kbd>←</kbd>
          <kbd>→</kbd> ходят по меткам, <kbd>Delete</kbd> убирает выбранную, <kbd>Esc</kbd> снимает выбор. Крестики не в
          порядке Tab: <kbd>Tab</kbd> сразу уходит из поля. Экранный диктор слышит, что добавлено, убрано или выбрано, на
          языке локали.
        </p>
      </template>
    </Tr>

    <h3>{{ tr('Other names', 'Другие имена') }}</h3>
    <div class="tag-demo">
      <TaoFormField :label="tr('Other names', 'Другие имена')" :hint="tr('What the race calls itself and what its neighbours call it', 'Самоназвание и как расу зовут соседи')">
        <TaoTagInput v-model="names" :placeholder="tr('Type a name and press Enter', 'Введите имя и нажмите Enter')" />
      </TaoFormField>
      <p class="tag-note">v-model: {{ JSON.stringify(names) }}</p>
    </div>

    <h3>{{ tr('Suggestions and max', 'Подсказки и предел') }}</h3>
    <div class="tag-demo">
      <TaoTagInput v-model="picked" :suggestions="genres" :max="3" :aria-label="tr('Genres', 'Жанры')" :placeholder="tr('Genres', 'Жанры')" />
      <p class="tag-note">{{ tr('No more than 3; what does not fit stays in the input', 'Не больше трёх; что не влезло, остаётся в поле') }}</p>
    </div>

    <h3>{{ tr('Empty, sizes, read-only and disabled', 'Пустое, размеры, только чтение и выключенное') }}</h3>
    <div class="tag-demo">
      <TaoTagInput v-model="labels" :aria-label="tr('Labels', 'Метки')" :placeholder="tr('Labels, separated by commas', 'Метки через запятую')" />
      <TaoTagInput v-model="small" size="small" :aria-label="tr('Labels', 'Метки')" />
      <TaoTagInput v-model="large" size="large" :aria-label="tr('Labels', 'Метки')" />
      <TaoTagInput :model-value="['Quendi', 'Eldar']" read-only :aria-label="tr('Labels', 'Метки')" />
      <TaoTagInput :model-value="['Quendi', 'Eldar']" disabled :aria-label="tr('Labels', 'Метки')" />
    </div>

    <div class="code-block">
      <pre><code>&lt;TaoFormField label="Other names"&gt;
  &lt;TaoTagInput v-model="names" placeholder="Type a name and press Enter" /&gt;
&lt;/TaoFormField&gt;

&lt;!-- suggestions under the field, no more than three tags --&gt;
&lt;TaoTagInput v-model="genres" :suggestions="allGenres" :max="3" aria-label="Genres" /&gt;

&lt;!-- seen and sent with the form, not changed --&gt;
&lt;TaoTagInput v-model="names" read-only name="names" /&gt;</code></pre>
    </div>
  </ShowcaseSection>
</template>

<style scoped>
.tag-demo {
  display: flex;
  flex-direction: column;
  gap: var(--tao-space-3);
  max-width: 28rem;
  margin: var(--tao-space-2) 0;
}

.tag-note {
  margin: 0;
  color: var(--tao-color-text-muted);
  font-size: var(--tao-font-size-sm);
  overflow-wrap: anywhere;
}
</style>
