<template>
  <MessageScreen
    v-if="view === 'invalid'"
    title="Không tìm thấy cuộc họp"
    description="Hãy kiểm tra lại mã hoặc đường liên kết"
  >
    <HomeButton />
  </MessageScreen>

  <MessageScreen
    v-else-if="view === 'error'"
    title="Không mở được cuộc họp"
    description="Hãy kiểm tra kết nối mạng rồi thử lại"
  >
    <Button size="lg" class="px-5" @click="load">Thử lại</Button>
    <HomeButton variant="outline" />
  </MessageScreen>

  <MessageScreen v-else-if="view === 'ended'" title="Cuộc họp đã kết thúc">
    <HomeButton />
  </MessageScreen>

  <MessageScreen
    v-else-if="view === 'denied'"
    title="Ai đó trong cuộc gọi đã từ chối yêu cầu của bạn"
  >
    <Button variant="outline" size="lg" class="px-5" @click="ask">Yêu cầu lại</Button>
    <HomeButton />
  </MessageScreen>

  <PostCallScreen
    v-else-if="view === 'left'"
    :reason="leftReason"
    @back="(mustAsk) => (mustAsk ? ask() : enter())"
  />

  <!-- Every room starts from scratch -->
  <MeetingRoom
    v-else-if="view === 'inCall' && meeting && join"
    :key="join.roomName"
    :meeting="meeting"
    :join="join"
    :breakout="breakout"
    :media="media"
    :effect-processor="effectProcessor"
    :is-instant="isInstant"
    :callees="callees"
    :switch-room="switchRoom"
    @left="onLeft"
  />

  <LoadingScreen v-else-if="!meeting || isLobbySkipped" />

  <LobbyLayout v-else :user="currentUser">
    <AskingScreen v-if="view === 'asking'" @cancel="cancelAsking" />
    <PreJoinScreen
      v-else
      :meeting="meeting"
      :is-joining="view === 'joining'"
      @join="enter"
      @ask="ask"
    />
  </LobbyLayout>
</template>

<script setup lang="ts">
import axios from 'axios'
import { DisconnectReason } from 'livekit-client'
import type { VideoCaptureOptions } from 'livekit-client'
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import {
  cancelJoinRequestApi,
  createJoinRequestApi,
  getMeetingApi,
  getMyJoinRequestApi,
  joinBreakoutApi,
  joinMeetingApi,
} from '@/apis/meetings'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/composables/useAuth'
import { useMeetingEvent } from '@/composables/useRealtime'
import { useRepeat } from '@/composables/useRepeat'
import type {
  IBreakoutTarget,
  ICallee,
  IMeetingDetail,
  IMeetingJoin,
  MeetingJoinMode,
} from '@/interfaces/meetings'
import { getMeetingErrorCode, getMeetingErrorMessage } from '@/utils/meetingError'

import { prepareEffect } from '../composables/useCameraEffect'
import { provideDeviceChoices } from '../composables/useDeviceChoices'
import AskingScreen from '../lobby/AskingScreen.vue'
import LobbyLayout from '../lobby/LobbyLayout.vue'
import PreJoinScreen from '../lobby/PreJoinScreen.vue'
import MeetingRoom from '../room/MeetingRoom.vue'
import type { IMediaState, SwitchRoom } from '../utils/breakouts'
import HomeButton from './HomeButton.vue'
import LoadingScreen from './LoadingScreen.vue'
import MessageScreen from './MessageScreen.vue'
import PostCallScreen from './PostCallScreen.vue'

const LOBBY_REFRESH_MS = 5000
const ASKING_REFRESH_MS = 3000

// The host not being there and the host refusing are join modes of the lobby
type View =
  | 'loading'
  | 'lobby'
  | 'asking'
  | 'denied'
  | 'joining'
  | 'inCall'
  | 'left'
  | 'ended'
  | 'invalid'
  | 'error'

// Join mode the backend answers with when it refuses to let the user in
const JOIN_MODE_BY_ERROR: Record<string, MeetingJoinMode> = {
  ASK_TO_JOIN: 'ASK',
  WAIT_FOR_HOST: 'WAIT_FOR_HOST',
  MEETING_NOT_LIVE: 'WAIT_FOR_HOST',
  ACCESS_DENIED: 'DENIED',
}

const isNotFound = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 404

// The meeting page of a user, from the lobby to the screen after the call
const props = defineProps<{ code: string }>()

const route = useRoute()
const router = useRouter()
const { currentUser } = useAuth()
const choices = provideDeviceChoices()

// People to call after entering. A link alone calls nobody, or anyone could make the user call
// others by sending it
const readCallees = (): ICallee[] => {
  const ids = String(route.query.ring ?? '')
    .split(',')
    .map(Number)
  const callees: ICallee[] = window.history.state?.callees ?? []
  return callees.filter(({ id }) => ids.includes(id))
}

const mustSkipLobby = () => route.query.instant !== undefined || route.query.autojoin !== undefined

const view = ref<View>('loading')
const meeting = shallowRef<IMeetingDetail | null>(null)
const join = shallowRef<IMeetingJoin | null>(null)
const breakout = shallowRef<IBreakoutTarget | null>(null)
const media = shallowRef<IMediaState>()
const effectProcessor = shallowRef<VideoCaptureOptions['processor']>()
const isInstant = ref(false)
const callees = shallowRef(readCallees())
const isLobbySkipped = ref(mustSkipLobby())
const leftReason = ref<DisconnectReason>()
let isEntering = false

watch(
  () => meeting.value?.title,
  (title, _, onCleanup) => {
    if (!title) return
    const previousTitle = document.title
    document.title = `${title} – EduMeet`
    onCleanup(() => {
      document.title = previousTitle
    })
  },
)

const load = async () => {
  view.value = 'loading'
  try {
    const { data } = await getMeetingApi(props.code)
    meeting.value = data
    choices.isMutedOnEntry = data.muteOnEntry
    view.value = 'lobby'
  } catch (error) {
    view.value = isNotFound(error) ? 'invalid' : 'error'
  }
}
load()

// Updates the lobby in the background; a failure is retried by the next one
const refresh = async () => {
  try {
    const { data } = await getMeetingApi(props.code)
    meeting.value = data
    return data
  } catch (error) {
    if (isNotFound(error)) view.value = 'ended'
    return null
  }
}

const onRefused = (error: unknown) => {
  isLobbySkipped.value = false
  if (isNotFound(error)) {
    view.value = 'ended'
    return
  }

  const joinMode = JOIN_MODE_BY_ERROR[getMeetingErrorCode(error)]
  if (joinMode && meeting.value) meeting.value = { ...meeting.value, joinMode }
  else toast.error(getMeetingErrorMessage(error, 'Không vào được cuộc họp, hãy thử lại'))
  view.value = 'lobby'
}

const enter = async () => {
  // An approval can arrive from the event and from the polling at the same time
  if (isEntering) return

  isEntering = true
  view.value = 'joining'
  try {
    const [{ data }, processor] = await Promise.all([
      joinMeetingApi(props.code),
      prepareEffect(choices),
    ])
    join.value = data
    breakout.value = null
    media.value = undefined
    effectProcessor.value = processor ?? undefined
    view.value = 'inCall'
  } catch (error) {
    onRefused(error)
  } finally {
    isEntering = false
  }
}

const switchRoom: SwitchRoom = async (target, newMedia) => {
  if (isEntering) return false

  isEntering = true
  try {
    // The user stays in the old room until the new one can be entered
    const [newJoin, newMeeting, processor] = await Promise.all([
      target ? joinBreakoutApi(props.code, target.id) : joinMeetingApi(props.code),
      getMeetingApi(props.code),
      prepareEffect(choices),
    ])
    join.value = newJoin.data
    meeting.value = newMeeting.data
    breakout.value = target
    media.value = newMedia && processor === null ? { ...newMedia, camera: false } : newMedia
    effectProcessor.value = processor ?? undefined
    isInstant.value = false
    callees.value = []
    return true
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Không chuyển phòng được'))
    return false
  } finally {
    isEntering = false
  }
}

const onLeft = async (reason?: DisconnectReason) => {
  // A closed breakout room is not the end of the meeting. Joining without asking would start a new
  // one
  if (breakout.value && reason === DisconnectReason.ROOM_DELETED) {
    const leftJoin = join.value
    const loaded = await refresh()
    if (loaded?.live && (await switchRoom(null))) return
    // Somewhere else already, or on the way there
    if (join.value !== leftJoin || isEntering) return
  }
  leftReason.value = reason
  isInstant.value = false
  callees.value = []
  isLobbySkipped.value = false
  view.value = 'left'
}

const ask = async () => {
  view.value = 'asking'
  try {
    const { data } = await createJoinRequestApi(props.code)
    if (data.status === 'ADMITTED') await enter()
  } catch (error) {
    onRefused(error)
  }
}

const cancelRequest = () => cancelJoinRequestApi(props.code).catch(() => undefined)

const cancelAsking = () => {
  view.value = 'lobby'
  cancelRequest()
}

// Going to another page gives up the request
onBeforeUnmount(() => {
  if (view.value === 'asking') cancelRequest()
})

// ?instant=1 and ?autojoin=1 skip the lobby, once
watch([view, () => route.query], () => {
  const isReady = view.value === 'lobby' || view.value === 'inCall'
  if (!isReady || !mustSkipLobby()) return

  const query = { ...route.query }
  const wasInstant = query.instant !== undefined
  for (const name of ['instant', 'autojoin', 'ring']) delete query[name]
  router.replace({ query })

  if (view.value === 'lobby' && meeting.value?.joinMode === 'DIRECT') {
    isInstant.value = wasInstant
    enter()
  } else {
    isLobbySkipped.value = false
  }
})

useRepeat(() => view.value === 'lobby', refresh, LOBBY_REFRESH_MS)

// The events below are faster, but they are lost while the connection is down
watch(view, (current, _, onCleanup) => {
  if (current !== 'asking') return

  let isOver = false
  const interval = window.setInterval(async () => {
    const answer = await getMyJoinRequestApi(props.code).catch(() => null)
    if (isOver || !answer) return

    const request = answer.data
    if (request?.status === 'ADMITTED') {
      enter()
    } else if (request && request.status !== 'PENDING') {
      view.value = 'denied'
    } else if (!request) {
      // Requests belong to one session: this one is over, or was never created
      const loaded = await refresh()
      if (!isOver && loaded && !loaded.live) view.value = 'ended'
    }
  }, ASKING_REFRESH_MS)
  onCleanup(() => {
    isOver = true
    window.clearInterval(interval)
  })
})

useMeetingEvent(
  ['MEETING_STARTED', 'JOIN_REQUEST_APPROVED', 'JOIN_REQUEST_DENIED', 'MEETING_ENDED'],
  ({ type, meetingCode }) => {
    if (meetingCode !== props.code) return

    if (type === 'MEETING_STARTED') {
      if (view.value === 'lobby') refresh()
      return
    }
    if (view.value !== 'asking') return
    if (type === 'JOIN_REQUEST_APPROVED') enter()
    if (type === 'JOIN_REQUEST_DENIED') view.value = 'denied'
    if (type === 'MEETING_ENDED') view.value = 'ended'
  },
)
</script>
