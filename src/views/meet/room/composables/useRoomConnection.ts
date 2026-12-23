import { ConnectionState, MediaDeviceFailure, Room, RoomEvent, Track } from 'livekit-client'
import type { DisconnectReason, VideoCaptureOptions } from 'livekit-client'
import { onUnmounted } from 'vue'
import { toast } from 'vue-sonner'

import type { IMeetingJoin } from '@/interfaces/meetings'

import { EFFECT_ERROR } from '../../composables/useCameraEffect'
import type { DeviceChoices } from '../../composables/useDeviceChoices'
import { getAudioCaptureOptions } from '../../utils/audioCapture'
import type { IMediaState } from '../../utils/breakouts'
import { getDeviceErrorMessage } from '../../utils/deviceError'
import { getSendResolution } from '../../utils/videoQuality'
import { useRoom, useRoomEvent } from './useRoom'

export const createRoom = (
  choices: DeviceChoices,
  processor: VideoCaptureOptions['processor'] | undefined,
) =>
  new Room({
    adaptiveStream: true,
    dynacast: true,
    publishDefaults: { simulcast: true },
    audioCaptureDefaults: { deviceId: choices.micId, ...getAudioCaptureOptions(choices.audio) },
    videoCaptureDefaults: {
      deviceId: choices.cameraId,
      resolution: getSendResolution(),
      processor,
    },
    audioOutput: { deviceId: choices.speakerId },
  })

const ERROR_NAMES: Record<MediaDeviceFailure, string> = {
  [MediaDeviceFailure.PermissionDenied]: 'NotAllowedError',
  [MediaDeviceFailure.NotFound]: 'NotFoundError',
  [MediaDeviceFailure.DeviceInUse]: 'NotReadableError',
  [MediaDeviceFailure.Other]: '',
}

interface IConnectionOptions {
  join: IMeetingJoin
  choices: DeviceChoices
  // Devices to start with
  media: IMediaState
  // Without a reason when the connection failed
  onLeft: (reason?: DisconnectReason) => void
}

// Enters the room, and leaves it with the component. Once, at the top of the room
export const useRoomConnection = ({ join, choices, media, onLeft }: IConnectionOptions) => {
  const room = useRoom()

  useRoomEvent(RoomEvent.SignalConnected, () => {
    // What goes wrong here is told by MediaDevicesError
    room.localParticipant.setMicrophoneEnabled(media.mic).catch(() => undefined)
    room.localParticipant.setCameraEnabled(media.camera).catch(() => undefined)
  })

  useRoomEvent(RoomEvent.MediaDevicesError, (error, kind) => {
    const failure = MediaDeviceFailure.getFailure(error) ?? MediaDeviceFailure.Other
    const isCamera = kind === 'videoinput'
    if (isCamera && failure === MediaDeviceFailure.Other && choices.effect.options) {
      toast.error(EFFECT_ERROR, { id: 'camera-effect' })
      return
    }
    toast.error(getDeviceErrorMessage(ERROR_NAMES[failure], isCamera ? 'máy ảnh' : 'micrô'), {
      id: `device-${kind}`,
    })
  })

  useRoomEvent(RoomEvent.Disconnected, onLeft)

  // Sound of the others. LiveKit makes an <audio> element for each
  useRoomEvent(RoomEvent.TrackSubscribed, (track) => {
    if (track.kind === Track.Kind.Audio) track.attach()
  })
  useRoomEvent(RoomEvent.TrackUnsubscribed, (track) => {
    if (track.kind === Track.Kind.Audio) track.detach()
  })

  room.connect(join.serverUrl, join.token).catch(() => {
    if (room.state === ConnectionState.Disconnected) onLeft()
  })

  // Not earlier: what is inside must not see everyone else leave
  onUnmounted(() => {
    room.disconnect()
  })
}
