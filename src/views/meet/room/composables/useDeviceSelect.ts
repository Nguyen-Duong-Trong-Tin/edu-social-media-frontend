import { RoomEvent } from 'livekit-client'
import { computed } from 'vue'
import { toast } from 'vue-sonner'

import { useDeviceChoices } from '../../composables/useDeviceChoices'
import { useDevices } from '../../composables/useDevices'
import { useMediaControls } from './useMediaControls'
import { useRoom, useRoomValue } from './useRoom'

const KINDS = {
  mic: { kind: 'audioinput', list: 'mics', choice: 'micId' },
  camera: { kind: 'videoinput', list: 'cameras', choice: 'cameraId' },
  speaker: { kind: 'audiooutput', list: 'speakers', choice: 'speakerId' },
} as const

export type DeviceName = keyof typeof KINDS

// Devices to choose from during the call, and the one in use
export const useDeviceSelect = (name: DeviceName) => {
  const { kind, list, choice } = KINDS[name]
  const room = useRoom()
  const choices = useDeviceChoices()
  const { mic, camera } = useMediaControls()
  // The first one turned on may be the first one that the user allows
  const devices = useDevices(() => [mic.isOn, camera.isOn])[list]
  const activeId = useRoomValue([RoomEvent.ActiveDeviceChanged], () => room.getActiveDevice(kind))

  return {
    devices: computed(() =>
      devices.value.map(({ deviceId, label }, index) => ({
        value: deviceId,
        label: label || `Thiết bị ${index + 1}`,
      })),
    ),
    selectedId: computed(() =>
      devices.value.some(({ deviceId }) => deviceId === activeId.value)
        ? activeId.value
        : devices.value[0]?.deviceId,
    ),
    select: async (deviceId: string) => {
      choices[choice] = deviceId
      try {
        await room.switchActiveDevice(kind, deviceId)
      } catch {
        toast.error('Không đổi được thiết bị')
      }
    },
  }
}
