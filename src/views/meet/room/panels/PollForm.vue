<template>
  <form class="flex flex-col gap-3 rounded-xl bg-muted p-4 text-sm" @submit.prevent="submit">
    <Textarea
      ref="questionField"
      v-model="question"
      rows="1"
      aria-label="Câu hỏi"
      placeholder="Câu hỏi"
      maxlength="300"
      class="max-h-28 min-h-9 resize-none [field-sizing:content]"
    />
    <div v-for="(_, index) in options" :key="index" class="flex gap-1">
      <Input
        v-model="options[index]"
        :aria-label="`Đáp án ${index + 1}`"
        :placeholder="`Đáp án ${index + 1}`"
        maxlength="200"
      />
      <Button
        v-if="options.length > MIN_OPTIONS"
        type="button"
        variant="ghost"
        size="icon"
        :aria-label="`Xoá đáp án ${index + 1}`"
        @click="options.splice(index, 1)"
      >
        <Trash2 />
      </Button>
    </div>
    <p v-if="hasTwins" role="alert" class="text-xs text-destructive">Các đáp án phải khác nhau</p>
    <Button
      v-if="options.length < MAX_OPTIONS"
      type="button"
      variant="link"
      class="self-start px-0"
      @click="options.push('')"
    >
      <Plus />
      Thêm đáp án
    </Button>
    <SwitchField v-model="showResults" label="Hiển thị kết quả cho mọi người" />
    <div class="flex justify-end gap-2">
      <Button type="button" variant="ghost" @click="emit('done')">Huỷ</Button>
      <LoadingButton type="submit" :disabled="!isReady" :loading="isSaving">
        Bắt đầu bình chọn
      </LoadingButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Plus, Trash2 } from '@lucide/vue'
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import type { ComponentPublicInstance } from 'vue'

import LoadingButton from '@/components/common/LoadingButton.vue'
import SwitchField from '@/components/common/SwitchField.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useActivities } from '../composables/useActivities'

const MIN_OPTIONS = 2
const MAX_OPTIONS = 10

const emit = defineEmits<{ done: [] }>()

const { addPoll } = useActivities()
const question = ref('')
const options = ref(['', ''])
const showResults = ref(true)
const isSaving = ref(false)

const questionField = useTemplateRef<ComponentPublicInstance>('questionField')
onMounted(() => questionField.value?.$el.focus())

const labels = computed(() => options.value.map((option) => option.trim()).filter(Boolean))
const hasTwins = computed(() => new Set(labels.value).size < labels.value.length)
const isReady = computed(
  () => !!question.value.trim() && labels.value.length >= MIN_OPTIONS && !hasTwins.value,
)

const submit = async () => {
  if (!isReady.value || isSaving.value) return
  isSaving.value = true
  const isSaved = await tryMeetingAction(
    () =>
      addPoll({
        question: question.value.trim(),
        options: labels.value,
        showResults: showResults.value,
      }),
    'Không tạo được bình chọn',
  )
  isSaving.value = false
  if (isSaved) emit('done')
}
</script>
