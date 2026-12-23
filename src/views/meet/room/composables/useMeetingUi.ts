import { useLocalStorage } from '@vueuse/core'
import { ref } from 'vue'

import type { IBreakoutTarget, IMeetingDetail, IMeetingJoin } from '@/interfaces/meetings'
import { createContext } from '@/utils/context'

import { isGuestIdentity } from '../../utils/roomMetadata'

export type PanelName =
  | 'details'
  | 'people'
  | 'chat'
  | 'activities'
  | 'host'
  | 'recording'
  | 'effects'
  | 'captions'
  | 'notes'
  | 'polls'
  | 'questions'
  | 'breakouts'
export type DialogName = 'layout' | 'settings' | 'shortcuts' | 'invite'

export type LayoutMode = 'AUTO' | 'TILED' | 'SPOTLIGHT' | 'SIDEBAR'

interface ILayoutPrefs {
  mode: LayoutMode
  // Tiles on one page of the TILED mode
  maxTiles: number
  hideWithoutVideo: boolean
  showSelf: boolean
}

const getDefaultLayout = (): ILayoutPrefs => ({
  mode: 'AUTO',
  maxTiles: 16,
  hideWithoutVideo: false,
  showSelf: true,
})

interface IMeetingUiOptions {
  meeting: IMeetingDetail
  join: IMeetingJoin
  breakout: IBreakoutTarget | null
}

// What the user has open or chosen in the room. Nothing here is shared with others
export const [provideMeetingUi, useMeetingUi] = createContext(
  'MeetingUi',
  ({ meeting, join, breakout }: IMeetingUiOptions) => {
    const panel = ref<PanelName | null>(null)
    const pinnedId = ref<string | null>(null)

    return {
      code: meeting.code,
      // As it was when the user entered. The live settings are in useRoomState
      meeting,
      join,
      // The breakout room this is, or null in the main room
      breakout,
      // I have no account: requests to the backend would fail
      isGuest: isGuestIdentity(join.identity),
      // Only one is open at a time
      panel,
      togglePanel: (name: PanelName) => {
        panel.value = panel.value === name ? null : name
      },
      dialog: ref<DialogName | null>(null),
      // See getTileId
      pinnedId,
      togglePin: (tileId: string) => {
        pinnedId.value = pinnedId.value === tileId ? null : tileId
      },
      // Remembered in this browser
      layout: useLocalStorage('edumeet-layout', getDefaultLayout, { mergeDefaults: true }),
    }
  },
)
