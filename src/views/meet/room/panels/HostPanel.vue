<template>
  <div class="flex flex-col gap-6 px-5 pb-6">
    <section class="flex flex-col gap-3">
      <h3 class="text-sm font-medium text-muted-foreground">Cho phép mọi người</h3>
      <SwitchField
        v-for="{ name, label } in PERMISSIONS"
        :key="name"
        :label="label"
        :model-value="settings[name]"
        @update:model-value="change({ [name]: $event })"
      />
    </section>

    <section class="flex flex-col gap-3">
      <h3 class="text-sm font-medium text-muted-foreground">Quyền truy cập cuộc họp</h3>
      <RadioList
        label="Quyền truy cập cuộc họp"
        :options="ACCESS_TYPES"
        :model-value="settings.accessType"
        @update:model-value="change({ accessType: $event })"
      />
      <SwitchField
        label="Cho phép khách không có tài khoản"
        :disabled="settings.accessType === 'RESTRICTED'"
        :model-value="settings.allowGuests && settings.accessType !== 'RESTRICTED'"
        @update:model-value="change({ allowGuests: $event })"
      />
    </section>

    <section class="flex flex-col gap-3">
      <SwitchField
        label="Người tổ chức phải tham gia trước"
        :disabled="hostMustJoinFirst === null"
        :model-value="hostMustJoinFirst ?? meeting.hostMustJoinFirst"
        @update:model-value="changeHostMustJoinFirst"
      />
      <SwitchField
        label="Tắt tiếng người tham gia khi vào"
        :model-value="settings.muteOnEntry"
        @update:model-value="change({ muteOnEntry: $event })"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { getMeetingApi, updateMeetingApi } from '@/apis/meetings'
import RadioList from '@/components/common/RadioList.vue'
import SwitchField from '@/components/common/SwitchField.vue'
import type { IMeetingUpdate } from '@/interfaces/meetings'
import { ACCESS_TYPES } from '@/utils/meetingAccess'
import { tryMeetingAction } from '@/utils/meetingAction'

import type { IRoomSettings } from '../../utils/roomMetadata'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useRoomState } from '../composables/useRoomState'

const PERMISSIONS = [
  { name: 'allowScreenShare', label: 'Chia sẻ màn hình' },
  { name: 'allowChat', label: 'Gửi tin nhắn trò chuyện' },
  { name: 'allowReactions', label: 'Gửi biểu tượng cảm xúc' },
  { name: 'allowMicrophone', label: 'Bật micrô' },
  { name: 'allowCamera', label: 'Bật video' },
] as const

const { code, meeting } = useMeetingUi()
const roomState = useRoomState()

// Changes are shown at once, and then come back to every host in the state of the room
const pending = ref<Partial<IRoomSettings>>({})
const settings = computed(() => ({ ...roomState.value.settings, ...pending.value }))
watch(
  () => roomState.value.settings,
  (arrived) => {
    const changes = Object.entries(pending.value) as [keyof IRoomSettings, unknown][]
    pending.value = Object.fromEntries(changes.filter(([name, value]) => arrived[name] !== value))
  },
)

// One after the other, so that the meeting ends up with the last change
let queue = Promise.resolve()
const save = (changes: IMeetingUpdate, undo: () => void) => {
  queue = queue.then(async () => {
    const isSaved = await tryMeetingAction(
      () => updateMeetingApi(code, changes),
      'Không lưu được cài đặt',
    )
    if (!isSaved) undo()
  })
}

const change = (changes: Partial<IRoomSettings>) => {
  pending.value = { ...pending.value, ...changes }
  save(changes, () => {
    pending.value = {}
  })
}

// The state of the room does not have this one. Null until it is loaded
const hostMustJoinFirst = ref<boolean | null>(null)
getMeetingApi(code)
  .then(
    ({ data }) => data,
    () => meeting,
  )
  .then((latest) => {
    hostMustJoinFirst.value = latest.hostMustJoinFirst
  })

const changeHostMustJoinFirst = (isOn: boolean) => {
  hostMustJoinFirst.value = isOn
  save({ hostMustJoinFirst: isOn }, () => {
    hostMustJoinFirst.value = !isOn
  })
}
</script>
