<template>
  <div
    class="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-white px-1.5 py-1 shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
    @mousedown.self.prevent="input?.focus()"
  >
    <RemovableChip v-for="email in emails" :key="email" :label="email" @remove="remove(email)" />
    <input
      :id="id"
      ref="input"
      :value="text"
      type="text"
      inputmode="email"
      autocomplete="off"
      autocapitalize="off"
      :placeholder="emails.length ? undefined : 'Nhập email rồi nhấn Enter'"
      class="h-6 min-w-24 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
      @input="onInput"
      @blur="add"
      @keydown="onKeydown"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { toast } from 'vue-sonner'

import RemovableChip from '@/components/common/RemovableChip.vue'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Several emails, typed one after the other or pasted together
defineProps<{ id?: string }>()
const emails = defineModel<string[]>({ required: true })

const input = useTemplateRef('input')
const text = ref('')

// What is not an email stays in the field to be corrected
const add = () => {
  const words = text.value.split(/[,;\s]+/).filter(Boolean)
  const wrong = words.filter((word) => !EMAIL_PATTERN.test(word))
  const valid = words.filter((word) => !wrong.includes(word))
  if (valid.length) emails.value = [...new Set([...emails.value, ...valid])]
  if (wrong.length) toast.error('Email không đúng định dạng', { id: 'invalid-email' })
  text.value = wrong.join(' ')
}

const remove = (email: string) => {
  emails.value = emails.value.filter((item) => item !== email)
  input.value?.focus()
}

const onInput = (event: Event) => {
  const { inputType, isComposing } = event as InputEvent
  text.value = (event.target as HTMLInputElement).value
  const separator = inputType === 'insertFromPaste' ? /[,;\s]/ : /[,;\s]$/
  if (!isComposing && separator.test(text.value)) add()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.isComposing) return
  const last = emails.value.at(-1)
  if (event.key === 'Enter') {
    event.preventDefault()
    add()
  } else if (event.key === 'Backspace' && !text.value && last) {
    remove(last)
  }
}
</script>
