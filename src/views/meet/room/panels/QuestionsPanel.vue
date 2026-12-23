<template>
  <div class="flex flex-col gap-4 px-4 pb-5 text-sm">
    <form class="flex flex-col gap-2" @submit.prevent="submit">
      <Textarea
        v-model="text"
        rows="2"
        aria-label="Đặt câu hỏi"
        placeholder="Đặt câu hỏi"
        :maxlength="MAX_LENGTH"
        class="max-h-40 min-h-14 resize-none [field-sizing:content]"
      />
      <LoadingButton type="submit" class="self-end" :disabled="!text.trim()" :loading="isSending">
        Gửi câu hỏi
      </LoadingButton>
    </form>

    <div
      v-if="questions.length"
      role="radiogroup"
      aria-label="Sắp xếp"
      class="grid grid-cols-2 gap-1 rounded-lg bg-background p-1"
    >
      <label
        v-for="{ value, label } in ORDERS"
        :key="value"
        class="cursor-pointer rounded-md py-1 text-center has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"
        :class="value === order ? 'bg-muted' : 'text-muted-foreground'"
      >
        <input v-model="order" type="radio" name="question-order" :value="value" class="sr-only" />
        {{ label }}
      </label>
    </div>
    <p v-else class="text-muted-foreground">Chưa có câu hỏi nào.</p>

    <ul v-if="open.length" aria-label="Chưa trả lời" class="flex flex-col gap-3">
      <QuestionItem v-for="question in open" :key="question.id" :question="question" />
    </ul>
    <section v-if="answered.length">
      <h3 class="mb-2 font-medium">Đã trả lời ({{ answered.length }})</h3>
      <ul aria-label="Đã trả lời" class="flex flex-col gap-3">
        <QuestionItem v-for="question in answered" :key="question.id" :question="question" />
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

import LoadingButton from '@/components/common/LoadingButton.vue'
import { Textarea } from '@/components/ui/textarea'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useActivities } from '../composables/useActivities'
import QuestionItem from './QuestionItem.vue'

const MAX_LENGTH = 1000
const ORDERS = [
  { value: 'popular', label: 'Phổ biến' },
  { value: 'newest', label: 'Mới nhất' },
] as const

const { questions, ask } = useActivities()
const order = ref<(typeof ORDERS)[number]['value']>('popular')
const text = ref('')
const isSending = ref(false)

const sorted = computed(() =>
  [...questions.value].sort(
    (a, b) => (order.value === 'popular' ? b.upvoteCount - a.upvoteCount : 0) || b.id - a.id,
  ),
)
const open = computed(() => sorted.value.filter((question) => !question.answered))
const answered = computed(() => sorted.value.filter((question) => question.answered))

const submit = async () => {
  const content = text.value.trim()
  if (!content || isSending.value) return
  isSending.value = true
  if (await tryMeetingAction(() => ask(content), 'Không gửi được câu hỏi')) text.value = ''
  isSending.value = false
}
</script>
