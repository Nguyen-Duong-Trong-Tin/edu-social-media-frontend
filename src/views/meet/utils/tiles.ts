import type { TrackReferenceOrPlaceholder } from '@livekit/components-core'
import { Track } from 'livekit-client'

// A person, or the screen they share. Without a publication when there is no camera
export type Tile = TrackReferenceOrPlaceholder

// Stays the same while the person turns the camera on and off
export const getTileId = ({ participant, source }: Pick<Tile, 'participant' | 'source'>) =>
  `${participant.identity}:${source}`

export const isScreenShare = ({ source }: Tile) => source === Track.Source.ScreenShare

export const hasVideo = ({ publication }: Tile) => !!publication && !publication.isMuted
