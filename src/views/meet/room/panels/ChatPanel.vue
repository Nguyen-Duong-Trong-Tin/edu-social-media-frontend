<template>
  <div class="flex h-full flex-col text-sm">
    <p class="mx-4 mb-2 rounded-lg bg-muted px-3 py-2 text-center text-xs text-foreground/80">
      Tin nhắn được lưu lại trong cuộc họp này. Người tham gia sau vẫn xem được.
    </p>

    <ul ref="list" aria-label="Tin nhắn" class="min-h-0 flex-1 overflow-y-auto px-4 py-2">
      <li
        v-for="{ message, isMine, isFollowUp } in rows"
        :key="message.id"
        class="group"
        :class="isFollowUp ? 'mt-1' : 'mt-4 first:mt-0'"
      >
        <div v-if="!isFollowUp" class="flex items-baseline gap-2">
          <span class="truncate font-medium">{{ isMine ? 'Bạn' : message.fullName }}</span>
          <span class="shrink-0 text-xs text-muted-foreground">
            {{ dayjs(message.createdAt).format('HH:mm') }}
          </span>
        </div>
        <div class="flex items-start gap-1">
          <p class="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
            <LinkedText :text="message.content" />
          </p>
          <Button
            v-if="isMine || canModerate"
            variant="ghost"
            size="icon-xs"
            aria-label="Xoá tin nhắn"
            title="Xoá tin nhắn"
            class="opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
            @click="tryMeetingAction(() => remove(message.id), 'Không xoá được tin nhắn')"
          >
            <Trash2 />
          </Button>
        </div>
      </li>
    </ul>

    <form class="flex items-end gap-2 p-4" @submit.prevent="submit">
      <Textarea
        v-model="text"
        rows="1"
        aria-label="Gửi tin nhắn"
        :placeholder="
          isLocked ? 'Người tổ chức đã tắt tính năng nhắn tin' : 'Gửi tin nhắn cho mọi người'
        "
        :maxlength="MAX_LENGTH"
        :disabled="isLocked"
        class="max-h-32 min-h-9 resize-none [field-sizing:content]"
        @keydown.enter="onEnter"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label="Gửi"
        title="Gửi"
        :disabled="isLocked || isSending || !text.trim()"
      >
        <SendHorizontal />
      </Button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { SendHorizontal, Trash2 } from '@lucide/vue'
import dayjs from 'dayjs'
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/composables/useAuth'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useChat } from '../composables/useChat'
import { useMyRole } from '../composables/useMyRole'
import { useRoomState } from '../composables/useRoomState'
import LinkedText from '../LinkedText.vue'

const MAX_LENGTH = 2000

const { currentUser } = useAuth()
const { messages, send, remove } = useChat()
const { canModerate } = useMyRole()
const roomState = useRoomState()

const list = useTemplateRef('list')
const text = ref('')
const isSending = ref(false)
const isLocked = computed(() => !roomState.value.settings.allowChat && !canModerate.value)

const rows = computed(() =>
  messages.value.map((message, index) => {
    const previous = messages.value[index - 1]
    return {
      message,
      isMine: message.userId === currentUser.value?.id,
      // Messages in a row from one person share the name and the time
      isFollowUp:
        previous?.userId === message.userId &&
        dayjs(message.createdAt).diff(previous.createdAt, 'minute') < 1,
    }
  }),
)

const scrollToEnd = () => list.value?.scrollTo({ top: list.value.scrollHeight })
onMounted(scrollToEnd)
watch(() => messages.value.length, scrollToEnd, { flush: 'post' })

const submit = async () => {
  const content = text.value.trim()
  if (!content || isSending.value) return

  isSending.value = true
  // Emptied right away, so that the next message can be typed meanwhile
  text.value = ''
  const isSent = await tryMeetingAction(() => send(content), 'Không gửi được tin nhắn')
  if (!isSent) text.value ||= content
  isSending.value = false
}

const onEnter = (event: KeyboardEvent) => {
  // Enter also ends the composition of a Vietnamese word
  if (event.shiftKey || event.isComposing) return
  event.preventDefault()
  submit()
}
</script>
