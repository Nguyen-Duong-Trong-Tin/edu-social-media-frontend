<template>
  <div v-if="relationship && relationship.status !== 'SELF'" class="flex gap-2">
    <Button
      v-if="relationship.status === 'NONE'"
      :disabled="isBusy"
      :class="mainClass"
      @click="change('REQUEST_SENT', () => sendFriendRequestApi(userId))"
    >
      <UserPlus class="hidden sm:block" /> Thêm bạn bè
    </Button>

    <Button
      v-else-if="relationship.status === 'REQUEST_SENT'"
      variant="secondary"
      :disabled="isBusy"
      :class="mainClass"
      @click="closeRequest('NONE', cancelFriendRequestApi)"
    >
      Huỷ lời mời
    </Button>

    <ActionMenu
      v-else-if="relationship.status === 'REQUEST_RECEIVED'"
      :actions="answers"
      align="start"
    >
      <Button :disabled="isBusy" :class="mainClass">Phản hồi <ChevronDown /></Button>
    </ActionMenu>

    <ActionMenu
      v-else-if="relationship.status === 'FRIENDS'"
      :actions="friendActions"
      align="start"
    >
      <Button variant="secondary" :disabled="isBusy" :class="mainClass">
        <UserCheck class="hidden sm:block" /> Bạn bè <ChevronDown />
      </Button>
    </ActionMenu>

    <Button
      v-else
      variant="secondary"
      :disabled="isBusy"
      :class="mainClass"
      @click="change('NONE', () => unblockUserApi(userId))"
    >
      Bỏ chặn
    </Button>

    <ActionMenu :actions="moreActions">
      <Button
        variant="secondary"
        size="icon"
        :disabled="isBusy"
        :aria-label="`Thêm lựa chọn với ${name}`"
      >
        <Ellipsis />
      </Button>
    </ActionMenu>

    <ConfirmDialog v-model:open="isConfirming" v-bind="confirmation" />
    <ReportDialog v-model:open="isReporting" target-type="USER" :target-id="userId" :name="name" />
  </div>
</template>

<script setup lang="ts">
import {
  Ban,
  Check,
  ChevronDown,
  Ellipsis,
  Flag,
  UserCheck,
  UserMinus,
  UserPlus,
  Video,
  X,
} from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import { toast } from 'vue-sonner'

import {
  acceptFriendRequestApi,
  blockUserApi,
  cancelFriendRequestApi,
  declineFriendRequestApi,
  getRelationshipApi,
  sendFriendRequestApi,
  unblockUserApi,
  unfriendApi,
} from '@/apis/friends'
import ReportDialog from '@/components/app/ReportDialog.vue'
import ActionMenu from '@/components/common/ActionMenu.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { useConfirmation } from '@/composables/useConfirmation'
import { useSocialEvent } from '@/composables/useRealtime'
import {
  notifyRelationshipChange,
  useRelationshipChange,
} from '@/composables/useRelationshipChange'
import { useStartCall } from '@/composables/useStartCall'
import type { IResponse } from '@/interfaces'
import type { IRelationship, RelationshipStatus } from '@/interfaces/friends'
import type { IMenuAction } from '@/interfaces/ui'
import { getFriendErrorCode, getFriendErrorMessage } from '@/utils/friendError'

// What the current user can do about their relationship with someone
const props = defineProps<{
  userId: number
  name: string
  avatar?: string | null
  // Loaded by the button when missing
  relationship?: IRelationship
}>()
// By the current user or by the other one
const emit = defineEmits<{ change: [relationship: IRelationship] }>()

// The button showed something that is no longer true
const OUTDATED_CODES = [
  'ALREADY_FRIENDS',
  'REQUEST_ALREADY_SENT',
  'REQUEST_NOT_PENDING',
  'NOT_FRIENDS',
]

// Without its icon it fits into a card on a phone
const mainClass = 'min-w-0 flex-1 px-2 sm:px-3'

// Null until loaded, and when the other person cannot be reached
const relationship = ref<IRelationship | null>(props.relationship ?? null)
const isBusy = ref(false)
const isReporting = ref(false)
const { isOpen: isConfirming, confirmation, ask } = useConfirmation()
const { startCall, isStarting } = useStartCall()

const sync = async () => {
  const { userId } = props
  const loaded = await getRelationshipApi(userId).then(
    ({ data }) => data,
    () => null,
  )
  // The card may show someone else by the time the answer arrives
  if (props.userId === userId) relationship.value = loaded
  return loaded
}

watch(
  () => [props.userId, props.relationship] as const,
  ([, given]) => {
    if (given) relationship.value = given
    else sync()
  },
  { immediate: true },
)

useRelationshipChange((changed) => {
  if (changed.userId === props.userId) relationship.value = changed
})

useSocialEvent(
  ['FRIEND_REQUEST_RECEIVED', 'FRIEND_REQUEST_CANCELED', 'FRIEND_REQUEST_ACCEPTED'],
  async (event) => {
    const otherId =
      event.type === 'FRIEND_REQUEST_RECEIVED'
        ? event.data.request.user.id
        : event.type === 'FRIEND_REQUEST_ACCEPTED'
          ? event.data.user.id
          : event.data.userId
    if (otherId !== props.userId) return
    const loaded = await sync()
    if (loaded) emit('change', loaded)
  },
)

// Shows the next status at once, and goes back when the request fails
const change = async (
  next: RelationshipStatus,
  request: () => Promise<IResponse<IRelationship | null>>,
) => {
  const previous = relationship.value
  if (!previous || isBusy.value) return

  relationship.value = { ...previous, status: next, requestId: null }
  isBusy.value = true
  try {
    const changed = (await request()).data ?? (await sync())
    if (!changed) return
    notifyRelationshipChange(changed)
    emit('change', changed)
  } catch (error) {
    const code = getFriendErrorCode(error)
    if (code === 'BLOCKED') {
      relationship.value = null
      toast.error(getFriendErrorMessage(error))
      return
    }
    relationship.value = previous
    if (code !== 'ALREADY_FRIENDS') toast.error(getFriendErrorMessage(error))
    if (OUTDATED_CODES.includes(code)) {
      const actual = await sync()
      if (actual) emit('change', actual)
    }
  } finally {
    isBusy.value = false
  }
}

const closeRequest = (
  next: RelationshipStatus,
  request: (id: number) => Promise<IResponse<IRelationship | null>>,
) => {
  // Read now: the next status has no request any more
  const id = relationship.value?.requestId
  if (id) change(next, () => request(id))
}

const answers: IMenuAction[] = [
  {
    label: 'Xác nhận',
    icon: Check,
    onSelect: () => closeRequest('FRIENDS', acceptFriendRequestApi),
  },
  {
    label: 'Xoá lời mời',
    icon: X,
    onSelect: () => closeRequest('NONE', declineFriendRequestApi),
  },
]

const friendActions = computed<IMenuAction[]>(() => [
  {
    label: 'Gọi video',
    icon: Video,
    isDisabled: isStarting.value,
    onSelect: () =>
      startCall([{ id: props.userId, fullName: props.name, avatar: props.avatar ?? null }]),
  },
  {
    label: 'Huỷ kết bạn',
    icon: UserMinus,
    onSelect: () =>
      ask({
        title: `Huỷ kết bạn với ${props.name}?`,
        description: 'Hai bạn sẽ không còn thấy bài viết dành cho bạn bè của nhau.',
        confirmText: 'Huỷ kết bạn',
        cancelText: 'Đóng',
        dangerous: true,
        action: () => change('NONE', () => unfriendApi(props.userId)),
      }),
  },
])

const moreActions = computed<IMenuAction[]>(() => [
  {
    label: 'Báo cáo',
    icon: Flag,
    onSelect: () => {
      isReporting.value = true
    },
  },
  {
    label: 'Chặn',
    icon: Ban,
    isDangerous: true,
    isHidden: relationship.value?.status === 'BLOCKED',
    onSelect: () =>
      ask({
        title: `Chặn ${props.name}?`,
        description:
          'Hai bạn sẽ không còn là bạn bè, không tìm thấy nhau và không xem được bài viết của nhau. Người này không được thông báo.',
        confirmText: 'Chặn',
        cancelText: 'Đóng',
        dangerous: true,
        action: () => change('BLOCKED', () => blockUserApi(props.userId)),
      }),
  },
])
</script>
