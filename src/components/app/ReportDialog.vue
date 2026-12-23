<template>
  <BaseDialog
    :open="open"
    :title="TITLES[targetType]"
    :width="480"
    :busy="isSending"
    keep-on-outside-click
    @update:open="emit('update:open', $event)"
  >
    <p class="mb-4 text-sm text-slate-600">
      <strong v-if="name" class="font-semibold">{{ name }}. </strong>
      Chỉ quản trị viên biết bạn đã gửi báo cáo này.
    </p>
    <form class="flex flex-col gap-4" @submit.prevent="send">
      <fieldset
        :disabled="isSending"
        :aria-describedby="isReasonMissing ? `${id}-error` : undefined"
      >
        <legend class="mb-2 text-sm font-semibold text-slate-700">Lý do</legend>
        <div class="flex flex-col gap-2.5">
          <label
            v-for="{ value, label } in REASONS"
            :key="value"
            class="flex w-fit cursor-pointer items-center gap-2.5 text-sm"
          >
            <input
              v-model="reason"
              type="radio"
              :name="`${id}-reason`"
              :value="value"
              class="h-4 w-4 accent-blue-600"
            />
            {{ label }}
          </label>
        </div>
        <p
          v-if="isReasonMissing"
          :id="`${id}-error`"
          role="alert"
          class="mt-2 text-sm text-red-600"
        >
          Hãy chọn lý do
        </p>
      </fieldset>

      <FormField v-slot="{ field }" label="Ghi chú">
        <Textarea
          v-bind="field"
          v-model="note"
          rows="3"
          :maxlength="MAX_NOTE_LENGTH"
          :disabled="isSending"
          placeholder="Cho chúng tôi biết thêm (không bắt buộc)"
        />
        <span class="self-end text-xs text-slate-500"
          >{{ note.length }} / {{ MAX_NOTE_LENGTH }}</span
        >
      </FormField>

      <div class="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          class="px-4"
          :disabled="isSending"
          @click="emit('update:open', false)"
        >
          Huỷ
        </Button>
        <LoadingButton
          type="submit"
          class="bg-red-600 px-4 text-white hover:bg-red-700"
          :loading="isSending"
        >
          Gửi báo cáo
        </LoadingButton>
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { toast } from 'vue-sonner'

import { createReportApi } from '@/apis/reports'
import BaseDialog from '@/components/common/BaseDialog.vue'
import FormField from '@/components/common/FormField.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { ReportReason, ReportTargetType } from '@/interfaces/reports'
import { getErrorMessage } from '@/utils/apiError'

// Sends a report to the admins. The other side is never told.
// TODO: posts can be reported too (USER_ARTICLE, GROUP_ARTICLE). Add the button to them once the
// feed shows real posts
const props = defineProps<{
  open: boolean
  targetType: ReportTargetType
  targetId: number
  // Of the person or the group
  name?: string
}>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'SPAM', label: 'Spam, quảng cáo' },
  { value: 'HARASSMENT', label: 'Quấy rối, xúc phạm' },
  { value: 'VIOLENCE', label: 'Bạo lực' },
  { value: 'SEXUAL_CONTENT', label: 'Nội dung khiêu dâm' },
  { value: 'FAKE_ACCOUNT', label: 'Giả mạo' },
  { value: 'OTHER', label: 'Lý do khác' },
]

const TITLES: Record<ReportTargetType, string> = {
  USER: 'Báo cáo người dùng',
  USER_ARTICLE: 'Báo cáo bài viết',
  GROUP: 'Báo cáo nhóm',
  GROUP_ARTICLE: 'Báo cáo bài viết',
}

const ERRORS: Record<string, string> = {
  CANNOT_TARGET_SELF: 'Bạn không thể báo cáo nội dung của chính mình',
  TOO_MANY_REQUESTS: 'Bạn đã gửi quá nhiều báo cáo. Hãy thử lại sau ít phút',
  'Report target not found': 'Nội dung này không còn nữa',
}

const MAX_NOTE_LENGTH = 500

const id = useId()
const reason = ref<ReportReason>()
const note = ref('')
const isSubmitted = ref(false)
const isSending = ref(false)
const isReasonMissing = computed(() => isSubmitted.value && !reason.value)

watch(
  () => props.open,
  () => {
    reason.value = undefined
    note.value = ''
    isSubmitted.value = false
  },
)

const send = async () => {
  isSubmitted.value = true
  if (isSending.value || !reason.value) return

  isSending.value = true
  try {
    await createReportApi({
      targetType: props.targetType,
      targetId: props.targetId,
      reason: reason.value,
      note: note.value.trim() || undefined,
    })
    toast.success('Cảm ơn bạn. Chúng tôi sẽ xem xét.')
    emit('update:open', false)
  } catch (error) {
    const code = getErrorMessage(error, '')
    if (code === 'ALREADY_REPORTED') {
      toast.info('Bạn đã báo cáo nội dung này rồi')
      emit('update:open', false)
    } else {
      toast.error(ERRORS[code] ?? 'Không gửi được báo cáo, hãy thử lại')
    }
  } finally {
    isSending.value = false
  }
}
</script>
