<template>
  <EmptyState v-if="error" :text="error" :icon="Info" />
  <LoadingSpinner v-else-if="!sessions" class="py-10" />
  <EmptyState v-else-if="!picked" :text="emptyText" />
  <template v-else>
    <SelectInput
      v-model="picked"
      aria-label="Buổi họp"
      class="m-1 mb-3 max-w-72"
      :options="
        choices.map(({ id, startedAt }) => ({
          value: id,
          label: `Buổi họp ${dayjs(startedAt).format('HH:mm DD/MM/YYYY')}`,
        }))
      "
    />
    <slot :session-id="picked" />
  </template>
</template>

<script setup lang="ts">
import { Info } from '@lucide/vue'
import dayjs from 'dayjs'
import { computed, ref, shallowRef } from 'vue'

import { getMeetingSessionsApi } from '@/apis/meetings'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import SelectInput from '@/components/common/SelectInput.vue'
import type { IMeetingSession } from '@/interfaces/meetings'
import { getMeetingErrorMessage } from '@/utils/meetingError'

// Lets a host choose one of the sessions of a meeting, the latest one first. The slot shows it
const props = defineProps<{
  code: string
  canPick: (session: IMeetingSession) => boolean
  // When there is nothing to pick
  emptyText: string
}>()

const sessions = shallowRef<IMeetingSession[] | null>(null)
const error = ref('')
const pickedId = ref<number>()

getMeetingSessionsApi(props.code)
  .then(({ data }) => {
    sessions.value = data
  })
  .catch((reason: unknown) => {
    error.value = getMeetingErrorMessage(reason, 'Không tải được các buổi họp')
  })

const choices = computed(() => (sessions.value ?? []).filter(props.canPick))
const picked = computed({
  get: () => pickedId.value ?? choices.value[0]?.id ?? 0,
  set: (id) => {
    pickedId.value = id
  },
})
</script>
