<template>
  <form class="flex flex-col gap-5" @submit.prevent="invite">
    <FormField v-slot="{ field }" label="Mời người đã có tài khoản">
      <UserSelect v-bind="field" v-model="users" can-call @call="call" />
    </FormField>
    <FormField v-slot="{ field }" label="Mời qua email">
      <EmailsField v-bind="field" v-model="emails" />
    </FormField>
    <LoadingButton
      type="submit"
      class="self-end px-4"
      :loading="isSending"
      :disabled="!users.length && !emails.length"
    >
      Gửi lời mời
    </LoadingButton>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'

import { inviteToMeetingApi, ringUsersApi } from '@/apis/meetings'
import FormField from '@/components/common/FormField.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import EmailsField from '@/components/meet/EmailsField.vue'
import UserSelect from '@/components/meet/UserSelect.vue'
import type { ICallee } from '@/interfaces/meetings'
import { tryMeetingAction } from '@/utils/meetingAction'

import { useMeetingUi } from '../composables/useMeetingUi'
import { useRoom } from '../composables/useRoom'

const emit = defineEmits<{ done: [] }>()

const room = useRoom()
const { code } = useMeetingUi()
const users = ref<ICallee[]>([])
const emails = ref<string[]>([])
const isSending = ref(false)

const invite = async () => {
  isSending.value = true
  const userIds = users.value.map(({ id }) => id)
  const isSent = await tryMeetingAction(
    () => inviteToMeetingApi(code, { userIds, emails: emails.value }),
    'Không gửi được lời mời',
  )
  isSending.value = false
  if (!isSent) return
  toast.success('Đã gửi lời mời')
  emit('done')
}

// Into the running meeting, right away
const call = async ({ id, fullName }: ICallee) => {
  if (room.getParticipantByIdentity(`user-${id}`)) {
    toast.info(`${fullName} đang ở trong cuộc họp`)
    return
  }
  const isRinging = await tryMeetingAction(() => ringUsersApi(code, [id]), 'Không gọi được')
  if (isRinging) toast.info(`Đang gọi ${fullName}…`, { id: `ring-${id}` })
}
</script>
