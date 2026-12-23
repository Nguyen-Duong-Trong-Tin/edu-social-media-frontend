import { useEventListener } from '@vueuse/core'

export const MOD_KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'

interface IShortcut {
  // KeyboardEvent.code, which does not depend on the keyboard layout
  code: string
  alt?: boolean
  action: () => void
}

// Runs an action on Ctrl/⌘ (+ Alt) + key while the room is open
export const useShortcuts = (shortcuts: IShortcut[]) =>
  useEventListener(window, 'keydown', (event) => {
    if (!event.ctrlKey && !event.metaKey) return
    const shortcut = shortcuts.find(
      ({ code, alt = false }) => code === event.code && alt === event.altKey,
    )
    if (!shortcut) return

    event.preventDefault()
    if (!event.repeat) shortcut.action()
  })
