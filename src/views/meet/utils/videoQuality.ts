import { VideoPresets } from 'livekit-client'

const SEND_KEY = 'edumeet-send-quality'
const RECEIVE_KEY = 'edumeet-receive-quality'

export type QualityChoice = 'AUTO' | 'HD' | 'SD'

const readChoice = (key: string): QualityChoice => {
  const saved = localStorage.getItem(key)
  return saved === 'HD' || saved === 'SD' ? saved : 'AUTO'
}

export const readSendQuality = () => readChoice(SEND_KEY)
export const saveSendQuality = (choice: QualityChoice) => localStorage.setItem(SEND_KEY, choice)

export const readReceiveQuality = () => readChoice(RECEIVE_KEY)
export const saveReceiveQuality = (choice: QualityChoice) =>
  localStorage.setItem(RECEIVE_KEY, choice)

// Size of the camera picture for the saved choice
export const getSendResolution = () =>
  (readSendQuality() === 'SD' ? VideoPresets.h360 : VideoPresets.h720).resolution
