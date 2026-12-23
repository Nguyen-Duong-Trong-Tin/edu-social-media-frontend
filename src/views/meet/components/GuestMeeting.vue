<template>
  <MessageScreen
    v-if="view === 'invalid'"
    title="Không tìm thấy cuộc họp"
    description="Hãy kiểm tra lại mã hoặc đường liên kết"
  >
    <LoginButton />
  </MessageScreen>

  <MessageScreen
    v-else-if="view === 'error'"
    title="Không mở được cuộc họp"
    description="Hãy kiểm tra kết nối mạng rồi thử lại"
  >
    <Button size="lg" class="px-5" @click="load">Thử lại</Button>
  </MessageScreen>

  <MessageScreen v-else-if="view === 'ended'" title="Cuộc họp đã kết thúc">
    <LoginButton />
  </MessageScreen>

  <MessageScreen
    v-else-if="view === 'denied'"
    title="Ai đó trong cuộc gọi đã từ chối yêu cầu của bạn"
  >
    <Button variant="outline" size="lg" class="px-5" @click="askAgain">Yêu cầu lại</Button>
    <LoginButton />
  </MessageScreen>

  <PostCallScreen v-else-if="view === 'left'" :reason="leftReason" @back="askAgain" />

  <MeetingRoom
    v-else-if="view === 'inCall' && admission"
    :meeting="toGuestMeeting(code, info?.title ?? 'Cuộc họp', admission)"
    :join="toGuestJoin(admission)"
    :breakout="null"
    :effect-processor="effectProcessor"
    :is-instant="false"
    :callees="[]"
    :switch-room="refuseSwitch"
    @left="onLeft"
  />

  <LoadingScreen v-else-if="!info || view === 'loading'" />

  <LobbyLayout v-else :user="null">
    <AskingScreen v-if="view === 'asking'" @cancel="cancelAsking" />
    <GuestForm v-else :title="info.title ?? ''" :is-live="info.live" @ask="ask" />
  </LobbyLayout>
</template>

<script setup lang="ts">
import axios from 'axios'
import type { DisconnectReason, VideoCaptureOptions } from 'livekit-client'
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import {
  cancelGuestRequestApi,
  createGuestRequestApi,
  getGuestRequestApi,
  getMeetingPublicInfoApi,
} from '@/apis/meetings'
import { Button } from '@/components/ui/button'
import { useRepeat } from '@/composables/useRepeat'
import type { IGuestAdmission, IMeetingPublicInfo } from '@/interfaces/meetings'
import { getMeetingErrorCode, getMeetingErrorMessage } from '@/utils/meetingError'
import { getLoginUrl } from '@/utils/session'

import { prepareEffect } from '../composables/useCameraEffect'
import { provideDeviceChoices } from '../composables/useDeviceChoices'
import AskingScreen from '../lobby/AskingScreen.vue'
import GuestForm from '../lobby/GuestForm.vue'
import LobbyLayout from '../lobby/LobbyLayout.vue'
import MeetingRoom from '../room/MeetingRoom.vue'
import {
  readGuestKey,
  readGuestName,
  saveGuestKey,
  toGuestJoin,
  toGuestMeeting,
} from '../utils/guest'
import LoadingScreen from './LoadingScreen.vue'
import LoginButton from './LoginButton.vue'
import MessageScreen from './MessageScreen.vue'
import PostCallScreen from './PostCallScreen.vue'

const LOBBY_REFRESH_MS = 5000
const ASKING_REFRESH_MS = 3000

type View =
  | 'loading'
  | 'lobby'
  | 'asking'
  | 'denied'
  | 'inCall'
  | 'left'
  | 'ended'
  | 'invalid'
  | 'error'

const isNotFound = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 404

// Guests stay in their room: breakout rooms need an account
const refuseSwitch = async () => false

// The meeting page of people who are not logged in. They ask with a name, and poll for the answer
const props = defineProps<{ code: string }>()

const router = useRouter()
const choices = provideDeviceChoices()

const view = ref<View>('loading')
const info = shallowRef<IMeetingPublicInfo | null>(null)
const admission = shallowRef<Required<IGuestAdmission>>()
const effectProcessor = shallowRef<VideoCaptureOptions['processor']>()
const leftReason = ref<DisconnectReason>()
let isEntering = false

const refresh = async () => {
  info.value = (await getMeetingPublicInfoApi(props.code)).data
  const isWaiting = view.value === 'loading' || view.value === 'lobby'
  if (isWaiting && !info.value.allowGuests) router.replace(getLoginUrl())
}

const load = async () => {
  view.value = 'loading'
  try {
    await refresh()
    if (info.value?.allowGuests) view.value = 'lobby'
  } catch (error) {
    view.value = isNotFound(error) ? 'invalid' : 'error'
  }
}
load()

useRepeat(
  () => view.value === 'lobby',
  () => refresh().catch(() => undefined),
  LOBBY_REFRESH_MS,
)

// Follows the answer of the host. False when a new request is needed
const follow = async (answer: IGuestAdmission) => {
  if (answer.status === 'PENDING') return true
  if (answer.status !== 'ADMITTED') return false
  if (isEntering) return true

  isEntering = true
  const processor = await prepareEffect(choices)
  isEntering = false
  // Given up meanwhile
  if (view.value !== 'asking') return true

  choices.isMutedOnEntry = answer.muteOnEntry ?? false
  effectProcessor.value = processor ?? undefined
  // Complete once admitted
  admission.value = answer as Required<IGuestAdmission>
  view.value = 'inCall'
  return true
}

const ask = async (name: string) => {
  view.value = 'asking'
  const oldKey = readGuestKey(props.code)
  if (oldKey) {
    // Reloading or leaving does not take the admission away
    const answer = await getGuestRequestApi(props.code, oldKey).catch(() => null)
    if (answer && (await follow(answer.data))) return
    saveGuestKey(props.code, null)
  }
  try {
    const { data } = await createGuestRequestApi(props.code, name)
    saveGuestKey(props.code, data.guestKey)
  } catch (error) {
    toast.error(
      getMeetingErrorCode(error) === 'TOO_MANY_REQUESTS'
        ? 'Bạn đã gửi quá nhiều yêu cầu, hãy thử lại sau ít phút'
        : getMeetingErrorMessage(error, 'Không gửi được yêu cầu'),
    )
    await load()
  }
}

const askAgain = () => ask(readGuestName())

const cancelRequest = () => {
  const guestKey = readGuestKey(props.code)
  saveGuestKey(props.code, null)
  if (guestKey) cancelGuestRequestApi(props.code, guestKey).catch(() => undefined)
}

const cancelAsking = () => {
  cancelRequest()
  view.value = 'lobby'
}

// Going to another page gives up the request
onBeforeUnmount(() => {
  if (view.value === 'asking') cancelRequest()
})

watch(view, (current, _, onCleanup) => {
  if (current !== 'asking') return

  let isOver = false
  const finish = (next: View) => {
    if (isOver) return
    saveGuestKey(props.code, null)
    view.value = next
  }
  const interval = window.setInterval(async () => {
    const guestKey = readGuestKey(props.code)
    if (!guestKey) return
    try {
      const { data } = await getGuestRequestApi(props.code, guestKey)
      if (!isOver && !(await follow(data))) finish('denied')
    } catch (error) {
      if (isNotFound(error) || getMeetingErrorCode(error) === 'MEETING_NOT_LIVE') finish('ended')
    }
  }, ASKING_REFRESH_MS)
  onCleanup(() => {
    isOver = true
    window.clearInterval(interval)
  })
})

const onLeft = (reason?: DisconnectReason) => {
  leftReason.value = reason
  view.value = 'left'
}
</script>
