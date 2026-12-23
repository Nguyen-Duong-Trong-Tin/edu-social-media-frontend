import dayjs from 'dayjs'

import type { IBreakoutTarget } from '@/interfaces/meetings'

// Devices to go on with in the next room
export interface IMediaState {
  mic: boolean
  camera: boolean
}

// Goes to a breakout room, or to the main room without a target. False when it failed
export type SwitchRoom = (target: IBreakoutTarget | null, media?: IMediaState) => Promise<boolean>

export const getEndTime = ({ endsAt }: Pick<IBreakoutTarget, 'endsAt'>) =>
  endsAt ? dayjs(endsAt).valueOf() : null

// 65 → "01:05"
export const formatSeconds = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
