<template>
  <ActionMenu :actions="actions" align="start">
    <button
      type="button"
      draggable="true"
      class="flex max-w-full cursor-grab items-center gap-1.5 rounded-full bg-border py-1 pl-1 pr-3 text-xs"
      @dragstart="$event.dataTransfer?.setData('text/plain', String(person.userId))"
    >
      <UserAvatar
        :user-id="person.userId"
        :name="person.fullName"
        :avatar="person.avatar"
        :size="22"
      />
      <span class="truncate">{{ person.fullName }}</span>
    </button>
  </ActionMenu>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import ActionMenu from '@/components/common/ActionMenu.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'

import type { IParticipantMeta } from '../../utils/roomMetadata'

// Dragged to a room, or moved with a menu where dragging does not work
const props = defineProps<{
  person: IParticipantMeta
  targets: { label: string; move: (userId: number) => void }[]
}>()

const actions = computed(() =>
  props.targets.map(({ label, move }) => ({ label, onSelect: () => move(props.person.userId) })),
)
</script>
