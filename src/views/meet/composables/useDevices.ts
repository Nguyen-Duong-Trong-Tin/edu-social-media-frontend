import { useEventListener } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

// Microphones, cameras and speakers. Their names only appear once the user has allowed a device,
// so the list is read again when `permission` changes
export const useDevices = (permission: () => unknown = () => null) => {
  const devices = shallowRef<MediaDeviceInfo[]>([])

  const load = async () => {
    try {
      // Without permission the browser hides the ids, and there is nothing to choose
      const found = await navigator.mediaDevices.enumerateDevices()
      devices.value = found.filter(({ deviceId }) => deviceId)
    } catch {
      // Not allowed, or not served over https
    }
  }
  watch(permission, load, { immediate: true })
  useEventListener(navigator.mediaDevices, 'devicechange', load)

  const ofKind = (kind: MediaDeviceKind) =>
    computed(() => devices.value.filter((device) => device.kind === kind))

  return {
    mics: ofKind('audioinput'),
    cameras: ofKind('videoinput'),
    speakers: ofKind('audiooutput'),
  }
}
