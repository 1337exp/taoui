<script setup>
import { computed } from 'vue'
import { TaoButton, useTaoLocale } from '@1337exp/taoui'

defineOptions({ name: 'LocaleOwn' })

// A component of the app, not of the kit: its texts are its own, the language is the kit's (the column's, here).
// Компонент приложения, а не набора: тексты у него свои, язык — набора (здесь — колонки).
const texts = {
  en: { save: 'Save draft', hint: 'Your own text' },
  ru: { save: 'Сохранить черновик', hint: 'Свой текст' },
  de: { save: 'Entwurf speichern', hint: 'Eigener Text' },
}

const locale = useTaoLocale()
const text = computed(() => texts[locale.value.code.slice(0, 2)] ?? texts.en)
</script>

<template>
  <div class="locale-own">
    <TaoButton size="small" variant="secondary">{{ text.save }}</TaoButton>
    <span>{{ text.hint }} · <code>{{ locale.code }}</code></span>
  </div>
</template>

<style scoped>
.locale-own {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--tao-color-text-muted);
  font-size: 13px;
}
</style>
