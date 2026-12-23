import type { IReportCreate } from '@/interfaces/reports'

import { http } from '.'

/** Fails with ALREADY_REPORTED while an earlier report of the same thing is open. */
export const createReportApi = (dto: IReportCreate) => http.post<null>('v1/reports', dto)
