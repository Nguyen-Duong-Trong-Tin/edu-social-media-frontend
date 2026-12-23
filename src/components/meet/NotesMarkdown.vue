<template>
  <!-- Safe: raw HTML is turned off, so everything in the notes is escaped -->
  <!-- eslint-disable vue/no-v-html -->
  <div
    class="[overflow-wrap:anywhere] [&_blockquote]:border-l-4 [&_blockquote]:border-slate-200 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:mb-1 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h3]:font-semibold [&_input]:mr-1.5 [&_li:has(>input)]:-ml-5 [&_li:has(>input)]:list-none [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-1 [&_table]:my-2 [&_td]:border [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:px-2 [&_th]:py-1 [&_ul]:list-disc [&_ul]:pl-6"
    v-html="html"
  />
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import { computed } from 'vue'

// Shows AI notes. Links and pictures lose everything but their text: the notes are made from what
// anyone in the meeting said
const props = defineProps<{ content: string }>()

const markdown = new MarkdownIt({ html: false, linkify: false })
markdown.renderer.rules.link_open = () => ''
markdown.renderer.rules.link_close = () => ''
markdown.renderer.rules.image = (tokens, index) =>
  markdown.utils.escapeHtml(tokens[index]?.content ?? '')

// "- [ ] something to do" and "- [x] done", as on GitHub
const TASK = /(<li>(?:\s*<p>)?)\[([ xX])\]\s/g

const html = computed(() =>
  markdown
    .render(props.content)
    .replace(
      TASK,
      (_, start: string, mark: string) =>
        `${start}<input type="checkbox" disabled${mark === ' ' ? '' : ' checked'}>`,
    ),
)
</script>
