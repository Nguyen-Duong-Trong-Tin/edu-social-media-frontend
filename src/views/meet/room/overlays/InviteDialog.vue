<template>
  <BaseDialog :open="dialog === 'invite'" title="Thêm người" @update:open="dialog = null">
    <div class="flex flex-col gap-5">
      <InviteForm v-if="canModerate" @done="dialog = null" />
      <div class="flex flex-col gap-1.5">
        <span class="text-sm font-semibold">
          {{ canModerate ? 'Hoặc chia sẻ đường liên kết' : 'Chia sẻ đường liên kết' }}
        </span>
        <MeetingLinkField :code="code" />
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'
import MeetingLinkField from '@/components/meet/MeetingLinkField.vue'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useMyRole } from '../composables/useMyRole'
import InviteForm from './InviteForm.vue'

const { code, dialog } = useMeetingUi()
const { canModerate } = useMyRole()
</script>
