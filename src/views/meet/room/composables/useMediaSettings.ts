import { LocalAudioTrack, LocalVideoTrack, RoomEvent, Track, VideoQuality } from 'livekit-client'
import type { RemoteTrackPublication } from 'livekit-client'
import { ref } from 'vue'

import { useDeviceChoices } from '../../composables/useDeviceChoices'
import type { IAudioProcessing } from '../../composables/useDeviceChoices'
import { getAudioCaptureOptions } from '../../utils/audioCapture'
import {
  getSendResolution,
  readReceiveQuality,
  readSendQuality,
  saveReceiveQuality,
  saveSendQuality,
} from '../../utils/videoQuality'
import type { QualityChoice } from '../../utils/videoQuality'
import { useRoom, useRoomEvent } from './useRoom'

// The highest layer sent is 720p, so only SD is a real limit
const getReceivedLayer = () =>
  readReceiveQuality() === 'SD' ? VideoQuality.MEDIUM : VideoQuality.HIGH

const limitQuality = (publication: RemoteTrackPublication) => {
  if (publication.source === Track.Source.Camera) publication.setVideoQuality(getReceivedLayer())
}

// Changes the filters of my microphone and the quality of the video during the call
export const useMediaSettings = () => {
  const room = useRoom()
  const { localParticipant, options } = room
  const choices = useDeviceChoices()
  const sendQuality = ref(readSendQuality())
  const receiveQuality = ref(readReceiveQuality())

  const changeAudio = async (changes: Partial<IAudioProcessing>) => {
    choices.audio = { ...choices.audio, ...changes }
    options.audioCaptureDefaults = {
      ...options.audioCaptureDefaults,
      ...getAudioCaptureOptions(choices.audio),
    }

    // The browser reads these only when it opens the microphone
    const track = localParticipant.getTrackPublication(Track.Source.Microphone)?.track
    if (track instanceof LocalAudioTrack) {
      await track.restartTrack({
        ...options.audioCaptureDefaults,
        deviceId: room.getActiveDevice('audioinput'),
      })
    }
  }

  const changeSendQuality = async (choice: QualityChoice) => {
    saveSendQuality(choice)
    sendQuality.value = choice
    const resolution = getSendResolution()
    options.videoCaptureDefaults = { ...options.videoCaptureDefaults, resolution }

    const track = localParticipant.getTrackPublication(Track.Source.Camera)?.track
    if (track instanceof LocalVideoTrack && !track.isMuted) {
      await track.restartTrack({ deviceId: room.getActiveDevice('videoinput'), resolution })
    }
  }

  const changeReceiveQuality = (choice: QualityChoice) => {
    saveReceiveQuality(choice)
    receiveQuality.value = choice
    room.remoteParticipants.forEach(({ videoTrackPublications }) =>
      videoTrackPublications.forEach((publication) =>
        limitQuality(publication as RemoteTrackPublication),
      ),
    )
  }

  return { sendQuality, receiveQuality, changeAudio, changeSendQuality, changeReceiveQuality }
}

// Keeps the chosen limit for the people who come later. Once in the room
export const useReceiveQualityLimit = () =>
  useRoomEvent(RoomEvent.TrackSubscribed, (_track, publication) => {
    if (readReceiveQuality() === 'SD') limitQuality(publication)
  })
