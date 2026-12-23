import axios from 'axios'

import type { IResponse } from '@/interfaces'

// A code comes first, and may be followed by its details
export const getErrors = (error: unknown) =>
  axios.isAxiosError<IResponse<unknown>>(error) ? (error.response?.data?.errors ?? []) : []

// The first error sent by the backend, or the fallback when there is none
export const getErrorMessage = (error: unknown, fallback: string) => getErrors(error)[0] ?? fallback
