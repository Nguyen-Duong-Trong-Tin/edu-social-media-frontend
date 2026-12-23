import type { IAnnouncement } from '@/interfaces/announcements'

import { http } from '.'

/** At most 3, warnings first. */
export const getActiveAnnouncementsApi = () => http.get<IAnnouncement[]>('v1/announcements/active')
