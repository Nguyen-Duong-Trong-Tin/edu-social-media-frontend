import { ParticipantEvent } from 'livekit-client'
import type { Participant, ParticipantEventCallbacks } from 'livekit-client'
import { computed, shallowRef, watch } from 'vue'
import type { ShallowRef } from 'vue'

import { parseParticipantMeta } from '../../utils/roomMetadata'

type GetParticipant = () => Participant
type EventName = keyof ParticipantEventCallbacks

const TRACK_EVENTS: EventName[] = [
  ParticipantEvent.TrackPublished,
  ParticipantEvent.TrackUnpublished,
  ParticipantEvent.TrackSubscribed,
  ParticipantEvent.TrackUnsubscribed,
  ParticipantEvent.LocalTrackPublished,
  ParticipantEvent.LocalTrackUnpublished,
  ParticipantEvent.TrackMuted,
  ParticipantEvent.TrackUnmuted,
]

// Something about a participant, read again after each of the events
const useParticipantValue = <T>(
  getParticipant: GetParticipant,
  events: EventName[],
  read: (participant: Participant) => T,
): Readonly<ShallowRef<T>> => {
  const value = shallowRef(read(getParticipant()))

  watch(
    getParticipant,
    (participant, _, onCleanup) => {
      const update = () => {
        value.value = read(participant)
      }
      update()
      events.forEach((event) => participant.on(event, update))
      onCleanup(() => events.forEach((event) => participant.off(event, update)))
    },
    { immediate: true },
  )
  return value
}

// Something about the microphone, the camera or the screen of a participant
export const useTrackValue = <T>(
  getParticipant: GetParticipant,
  read: (participant: Participant) => T,
) => useParticipantValue(getParticipant, TRACK_EVENTS, read)

export const useIsMicOn = (getParticipant: GetParticipant) =>
  useTrackValue(getParticipant, (participant) => participant.isMicrophoneEnabled)

export const useIsCameraOn = (getParticipant: GetParticipant) =>
  useTrackValue(getParticipant, (participant) => participant.isCameraEnabled)

export const useIsPresenting = (getParticipant: GetParticipant) =>
  useTrackValue(getParticipant, (participant) => participant.isScreenShareEnabled)

export const useIsSpeaking = (getParticipant: GetParticipant) =>
  useParticipantValue(
    getParticipant,
    [ParticipantEvent.IsSpeakingChanged],
    (participant) => participant.isSpeaking,
  )

export const useConnectionQuality = (getParticipant: GetParticipant) =>
  useParticipantValue(
    getParticipant,
    [ParticipantEvent.ConnectionQualityChanged],
    (participant) => participant.connectionQuality,
  )

export const useMetadataText = (getParticipant: GetParticipant) =>
  useParticipantValue(
    getParticipant,
    [ParticipantEvent.ParticipantMetadataChanged],
    (participant) => participant.metadata,
  )

// Name, avatar, role and raised hand
export const useParticipantMeta = (getParticipant: GetParticipant) => {
  const metadata = useMetadataText(getParticipant)
  return computed(() => parseParticipantMeta(metadata.value, getParticipant().name))
}
