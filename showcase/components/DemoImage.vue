<script setup>
import { ref } from 'vue'
import { TaoImage, TaoImageViewer, TaoButton } from '@1337exp/taoui'
import ShowcaseSection from './ShowcaseSection.vue'
import Tr from './Tr.vue'
import { propTables } from '../propTables.js'

defineOptions({ name: 'DemoImage' })

const imageSrc = ref('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMTYwIDEyMCI+CiAgPHJlY3Qgd2lkdGg9IjE2MCIgaGVpZ2h0PSIxMjAiIGZpbGw9IiNlNWU1ZTUiLz4KICA8cmVjdCB4PSIxIiB5PSIxIiB3aWR0aD0iMTU4IiBoZWlnaHQ9IjExOCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYmZiZmJmIiBzdHJva2Utd2lkdGg9IjIiLz4KICA8dGV4dCB4PSI4MCIgeT0iNjUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjY2NjY2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5kZW1vIGltYWdlPC90ZXh0Pgo8L3N2Zz4K')
// a big picture, larger than most screens, to open to its real size / большая картинка, больше почти любого экрана
const bigSrc = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="0 0 2400 1600">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b5876"/><stop offset="1" stop-color="#4e4376"/></linearGradient></defs>' +
  '<rect width="2400" height="1600" fill="url(#g)"/>' +
  Array.from({ length: 24 }, (_, i) => '<circle cx="' + (100 + i * 95) + '" cy="' + (800 + Math.sin(i / 2) * 500) + '" r="' + (20 + (i % 5) * 12) + '" fill="#fff" fill-opacity="0.25"/>').join('') +
  '<text x="1200" y="820" font-family="sans-serif" font-size="96" fill="#fff" text-anchor="middle">2400 × 1600</text></svg>')
const viewing = ref(false)
</script>

<template>
  <ShowcaseSection id="image" :tables="propTables['image']">
    <h2>TaoImage</h2>
          <Tr>
            <template #en>
              <p>
                A wrapper over <code>&lt;img&gt;</code>: fade-in and a placeholder. It loads immediately by default.
                <code>lazy</code> — the browser defers loading until the image is near the screen.
              </p>
            </template>
            <template #ru>
              <p>
                Обёртка над <code>&lt;img&gt;</code>: fade-in и плейсхолдер. По умолчанию грузится сразу.
                <code>lazy</code> — браузер сам отложит загрузку, пока картинка не рядом с экраном.
              </p>
            </template>
          </Tr>
    
          <div style="width: 160px; height: 120px;">
            <TaoImage :src="imageSrc" />
          </div>
          <div style="width: 160px; height: 120px; margin-top: 12px;">
            <TaoImage src="https://invalid.example/missing.png" placeholder-text="No image available" />
          </div>
    
          <Tr>
            <template #en>
              <p>
                <code>zoomable</code> — a click opens the picture over the page in <code>TaoImageViewer</code>, fitted to the screen.
                A picture larger than the screen opens to its real size on a click and is dragged about. The viewer is also used by itself, with <code>v-model</code>.
              </p>
            </template>
            <template #ru>
              <p>
                <code>zoomable</code> — клик открывает картинку поверх страницы в <code>TaoImageViewer</code>, вписанной в экран.
                Картинку больше экрана клик показывает в настоящем размере, её можно таскать. Просмотр можно открыть и самому, через <code>v-model</code>.
              </p>
            </template>
          </Tr>
          <div style="display: flex; gap: 12px; align-items: center;">
            <div style="width: 160px; height: 107px;">
              <TaoImage :src="bigSrc" alt="2400 × 1600" zoomable />
            </div>
            <TaoButton @click="viewing = true">TaoImageViewer</TaoButton>
            <TaoImageViewer v-model="viewing" :src="bigSrc" alt="2400 × 1600" caption="2400 × 1600" />
          </div>

          <div class="code-block">
            <pre><code>&lt;TaoImage :src="imageUrl" zoomable /&gt;
&lt;TaoImageViewer v-model="open" :src="imageUrl" caption="…" /&gt;
&lt;TaoImage :src="imageUrl" /&gt;
&lt;TaoImage :src="imageUrl" lazy /&gt;
&lt;TaoImage placeholder-text="No image available" /&gt;</code></pre>
          </div>
  </ShowcaseSection>
</template>
