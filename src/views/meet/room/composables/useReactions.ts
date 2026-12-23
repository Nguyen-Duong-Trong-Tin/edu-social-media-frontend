import type { Participant } from 'livekit-client'
import { computed, ref, shallowRef } from 'vue'

import { createContext } from '@/utils/context'
import { hasHostRights } from '@/utils/meetingAccess'

import { EMOJIS } from '../../utils/emojis'
import { parseParticipantMeta } from '../../utils/roomMetadata'
import { useMyRole } from './useMyRole'
import { useRoom } from './useRoom'
import { publishData, useParticipantData } from './useRoomData'
import { useRoomState } from './useRoomState'

const TOPIC = 'reaction'
const MIN_INTERVAL_MS = 500
const VISIBLE_MS = 4000
const MAX_VISIBLE = 40

interface IReaction {
  id: number
  emoji: string
  // Of the participant
  identity: string
  name: string
}

export const [provideReactions, useReactions] = createContext('Reactions', () => {
  const room = useRoom()
  const roomState = useRoomState()
  const { isOrganizer } = useMyRole()
  const reactions = shallowRef<IReaction[]>([])
  let lastId = 0
  let lastSentAt = 0

  const show = (participant: Participant, emoji: string) => {
    // The name comes from the participant: the message could claim to be from anyone
    const { role, fullName } = parseParticipantMeta(participant.metadata, participant.name)
    if (!roomState.value.settings.allowReactions && !hasHostRights(role)) return

    const id = ++lastId
    const reaction = {
      id,
      emoji,
      identity: participant.identity,
      name: participant.isLocal ? 'Bạn' : fullName,
    }
    reactions.value = [...reactions.value, reaction].slice(-MAX_VISIBLE)
    window.setTimeout(() => {
      reactions.value = reactions.value.filter((item) => item.id !== id)
    }, VISIBLE_MS)
  }

  useParticipantData(TOPIC, ({ emoji }, participant) => {
    if (typeof emoji === 'string' && EMOJIS.includes(emoji)) show(participant, emoji)
  })

  const react = (emoji: string) => {
    const now = Date.now()
    if (now - lastSentAt < MIN_INTERVAL_MS) return
    lastSentAt = now

    const { metadata, name } = room.localParticipant
    const { userId, fullName } = parseParticipantMeta(metadata, name)
    show(room.localParticipant, emoji)
    publishData(room, TOPIC, { emoji, userId, fullName, sentAt: now }, false)
  }

  return {
    reactions,
    isBarOpen: ref(false),
    canReact: computed(() => roomState.value.settings.allowReactions || isOrganizer.value),
    react,
  }
})
