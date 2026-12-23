import { LocalVideoTrack, Track } from 'livekit-client'
import { watch } from 'vue'

import { createContext } from '@/utils/context'

import { useCameraEffect } from '../../composables/useCameraEffect'
import { useDeviceChoices } from '../../composables/useDeviceChoices'
import { createEffectProcessor } from '../../utils/cameraEffects'
import { useTrackValue } from './useParticipant'
import { useRoom } from './useRoom'

// Keeps the chosen effect on my camera, now and each time it starts
export const [provideMyCamera, useMyCamera] = createContext('MyCamera', () => {
  const room = useRoom()
  const choices = useDeviceChoices()

  const track = useTrackValue(
    () => room.localParticipant,
    (me) => {
      const publication = me.getTrackPublication(Track.Source.Camera)
      const current = publication?.track
      return current instanceof LocalVideoTrack && !publication?.isMuted ? current : null
    },
  )
  const isApplying = useCameraEffect(track)

  // A camera started later must have the effect from its first picture on
  watch(
    () => choices.effect,
    async (effect, _, onCleanup) => {
      let isOutdated = false
      onCleanup(() => {
        isOutdated = true
      })
      // useCameraEffect tells what went wrong when the camera is on
      const processor = await createEffectProcessor(effect).catch(() => undefined)
      if (isOutdated) return

      room.options.videoCaptureDefaults = { ...room.options.videoCaptureDefaults, processor }
      // A camera that is off would come back with the old effect, so start a new one instead
      const publication = room.localParticipant.getTrackPublication(Track.Source.Camera)
      if (publication?.isMuted && publication.track) {
        room.localParticipant.unpublishTrack(publication.track)
      }
    },
  )

  return {
    // Null while it is off
    track,
    isApplying,
  }
})
