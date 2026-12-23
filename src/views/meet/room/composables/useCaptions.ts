import { useLocalStorage } from '@vueuse/core'
import type { Participant } from 'livekit-client'
import { computed, ref, shallowRef, watch } from 'vue'
import { toast } from 'vue-sonner'

import { setCaptionsApi, startTranscriptApi, stopTranscriptApi } from '@/apis/meetings'
import { useRepeat } from '@/composables/useRepeat'
import { createContext } from '@/utils/context'
import { tryMeetingAction } from '@/utils/meetingAction'

import { parseParticipantMeta } from '../../utils/roomMetadata'
import { canRecognizeSpeech } from '../../utils/speechRecognition'
import type { ISpeechSegment } from '../../utils/speechRecognition'
import { useMeetingUi } from './useMeetingUi'
import { useIsMicOn } from './useParticipant'
import { useRoom } from './useRoom'
import { publishData, useParticipantData } from './useRoomData'
import { useRoomState } from './useRoomState'
import { useSpeechCaptions } from './useSpeechCaptions'
import { useTranscriptSender } from './useTranscriptSender'

const TOPIC = 'caption'
const NOTICE_KEY = 'edumeet-speech-notice'
const MAX_LINES = 3
const MAX_LENGTH = 1000
const SEND_INTERVAL_MS = 200
const VISIBLE_MS = 4000
const FADE_MS = 500
// Words said before the transcript stopped can become final a moment later
const LATE_MS = 5000

export const PRIVACY_NOTICE =
  'Phụ đề dùng dịch vụ nhận dạng giọng nói của trình duyệt (âm thanh có thể được gửi tới nhà cung cấp trình duyệt).'
export const NO_SPEECH_NOTICE =
  'Trình duyệt của bạn không hỗ trợ nhận dạng giọng nói. Lời bạn nói sẽ không có phụ đề.'

export type CaptionSize = 'small' | 'medium' | 'large'
type CaptionLang = 'vi-VN' | 'en-US'

export const CAPTION_SIZES: { value: CaptionSize; label: string }[] = [
  { value: 'small', label: 'Nhỏ' },
  { value: 'medium', label: 'Vừa' },
  { value: 'large', label: 'Lớn' },
]
export const CAPTION_LANGS: { value: CaptionLang; label: string }[] = [
  { value: 'vi-VN', label: 'Tiếng Việt' },
  { value: 'en-US', label: 'Tiếng Anh' },
]

interface ICaptionPrefs {
  size: CaptionSize
  // Language I speak
  lang: CaptionLang
}

const getDefaultPrefs = (): ICaptionPrefs => ({ size: 'medium', lang: 'vi-VN' })

interface ICaptionLine {
  // Unique in the room
  key: string
  name: string
  text: string
  isFinal: boolean
  isFading: boolean
  updatedAt: number
}

// Shows the captions of everyone, and makes those of what I say
export const [provideCaptions, useCaptions] = createContext('Captions', () => {
  const room = useRoom()
  const { code, isGuest } = useMeetingUi()
  const roomState = useRoomState()
  const isMicOn = useIsMicOn(() => room.localParticipant)

  // They are on for the room
  const isActive = computed(() => roomState.value.captions.active)
  // I want to see them
  const isShown = ref(false)
  const isTranscribing = computed(() => roomState.value.transcript.active)
  // The transcript belongs to accounts, so what guests say is not in it
  const isTranscribed = computed(() => isTranscribing.value && !isGuest)
  const isNeeded = computed(() => isActive.value || isTranscribed.value)
  const isRefused = ref(false)
  // Remembered in this browser
  const prefs = useLocalStorage('edumeet-captions', getDefaultPrefs, { mergeDefaults: true })

  const lines = shallowRef<ICaptionLine[]>([])

  const showLine = (
    participant: Participant,
    { id, text, isFinal }: Pick<ISpeechSegment, 'id' | 'text' | 'isFinal'>,
  ) => {
    const key = `${participant.identity}/${id}`
    const line = {
      key,
      // The name comes from the participant: the message could claim to be from anyone
      name: participant.isLocal
        ? 'Bạn'
        : parseParticipantMeta(participant.metadata, participant.name).fullName,
      text,
      isFinal,
      isFading: false,
      updatedAt: Date.now(),
    }
    const previous = lines.value.find((item) => item.key === key)
    // Unfinished text can be overtaken by the final one
    if (previous?.isFinal && !isFinal) return
    lines.value = previous
      ? lines.value.map((item) => (item === previous ? line : item))
      : [...lines.value, line].slice(-MAX_LINES)
  }

  useParticipantData(TOPIC, ({ segmentId, text, isFinal }, participant) => {
    if (typeof segmentId !== 'string' || typeof text !== 'string' || !text) return
    showLine(participant, {
      id: segmentId,
      text: text.slice(0, MAX_LENGTH),
      isFinal: isFinal === true,
    })
  })

  const fadeOldLines = () => {
    const now = Date.now()
    lines.value = lines.value
      .filter(({ updatedAt }) => now - updatedAt < VISIBLE_MS + FADE_MS)
      .map((line) => ({ ...line, isFading: now - line.updatedAt >= VISIBLE_MS }))
  }
  useRepeat(() => lines.value.length > 0, fadeOldLines, FADE_MS / 2)

  const sendToTranscript = useTranscriptSender(code, () => isTranscribed.value)
  let stoppedAt = 0
  let lastSent = { id: '', at: 0 }

  const onSegment = (segment: ISpeechSegment) => {
    const { id, text, isFinal, lang, spokenAt } = segment
    const now = Date.now()
    const isLate = !isGuest && spokenAt <= stoppedAt && now - stoppedAt < LATE_MS
    if (isFinal && (isTranscribed.value || isLate)) sendToTranscript(segment)
    if (!isActive.value) return

    showLine(room.localParticipant, segment)
    // The text changes many times a second while someone speaks
    if (!isFinal && lastSent.id === id && now - lastSent.at < SEND_INTERVAL_MS) return
    lastSent = { id, at: now }

    const { metadata, name } = room.localParticipant
    const { userId, fullName } = parseParticipantMeta(metadata, name)
    publishData(
      room,
      TOPIC,
      {
        segmentId: id,
        userId,
        fullName,
        text: text.slice(0, MAX_LENGTH),
        isFinal,
        lang,
        sentAt: now,
      },
      isFinal,
    )
  }

  useSpeechCaptions({
    isEnabled: () => isNeeded.value && isMicOn.value && !isRefused.value,
    getLang: () => prefs.value.lang,
    onSegment,
    onRefused: () => {
      isRefused.value = true
      toast.warning(
        'Trình duyệt không cho phép nhận dạng giọng nói. Lời bạn nói sẽ không có phụ đề.',
        { id: 'speech-refused' },
      )
    },
  })

  watch(
    [isNeeded, isMicOn],
    ([needed, micOn]) => {
      if (!needed) return
      if (!canRecognizeSpeech) {
        toast.warning(NO_SPEECH_NOTICE, { id: 'no-speech', duration: 8000 })
      } else if (micOn && !localStorage.getItem(NOTICE_KEY)) {
        localStorage.setItem(NOTICE_KEY, '1')
        toast.info(PRIVACY_NOTICE, { id: 'speech', duration: 10_000 })
      }
    },
    { immediate: true },
  )

  watch(
    isTranscribing,
    (active, wasActive) => {
      if (active) {
        toast.info('Cuộc họp đang được chép lời', { id: 'transcript' })
      } else if (wasActive) {
        stoppedAt = Date.now()
        toast.info('Đã dừng chép lời', { id: 'transcript-stopped' })
      }
    },
    { immediate: true },
  )

  // A request is on its way
  const isBusy = ref(false)
  const run = async (action: () => Promise<unknown>) => {
    isBusy.value = true
    await tryMeetingAction(action)
    isBusy.value = false
  }

  // Turns them on or off for everyone
  const setActive = (active: boolean) => run(() => setCaptionsApi(code, active))

  const toggleShown = () => {
    // Shown but turned off by the host: the user wants them on again
    isShown.value = !(isShown.value && isActive.value)
    if (!isShown.value || isActive.value) return
    if (isGuest) {
      toast.info('Phụ đề sẽ hiện khi có người bật cho cả cuộc họp', { id: 'guest-captions' })
    } else {
      setActive(true)
    }
  }

  return {
    isActive,
    // I see them now
    isOn: computed(() => isShown.value && isActive.value),
    toggleShown,
    setActive,
    isTranscribing,
    setTranscribing: (active: boolean) =>
      run(() => (active ? startTranscriptApi(code) : stopTranscriptApi(code))),
    isBusy,
    lines,
    prefs,
  }
})
