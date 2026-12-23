<template>
  <Transition
    enter-active-class="transition duration-200"
    enter-from-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-200"
    leave-to-class="opacity-0"
  >
    <button
      v-if="preview"
      :key="preview.id"
      type="button"
      class="fixed bottom-[5.5rem] right-4 z-30 w-72 rounded-xl bg-white px-4 py-3 text-left text-sm text-[#202124] shadow-2xl"
      @click="panel = 'chat'"
    >
      <span class="block truncate font-medium">{{ preview.fullName }}</span>
      <span class="line-clamp-2 [overflow-wrap:anywhere]">{{ preview.content }}</span>
    </button>
  </Transition>
</template>

<script setup lang="ts">
import { useChat } from '../composables/useChat'
import { useMeetingUi } from '../composables/useMeetingUi'

// New message shown for a moment while the chat is closed
const { preview } = useChat()
const { panel } = useMeetingUi()
</script>
