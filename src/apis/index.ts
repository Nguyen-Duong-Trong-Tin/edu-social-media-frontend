import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'

import configs from '@/configs'
import type { IResponse } from '@/interfaces'
import type { IAuthRefreshTokenResponse } from '@/interfaces/auth'
import {
  clearSession,
  getAccessToken,
  getLoginUrl,
  getRefreshToken,
  isGuestPath,
  isPublicPath,
  saveAccessToken,
} from '@/utils/session'

type RetriedConfig = InternalAxiosRequestConfig & { isRetry?: boolean }

export const LOGIN_URL = 'v1/auth/user/login'
export const LOGOUT_URL = 'v1/auth/logout'

const axiosApi = axios.create({
  baseURL: configs.API_BASE_URL,
})

const getBearer = () => {
  const accessToken = getAccessToken()
  return accessToken ? `Bearer ${accessToken}` : undefined
}

// Firefox ends the requests of a page that is being left without an error, and axios takes that for
// an answer
const failWithoutStatus = <T extends AxiosResponse>(response: T) => {
  if (!response.status) throw new AxiosError('No answer', AxiosError.ERR_NETWORK, response.config)
  return response
}

const requestNewAccessToken = async () => {
  const accessToken = getAccessToken()
  const refreshToken = getRefreshToken()
  if (!accessToken || !refreshToken) throw new Error('No session to refresh')

  // Plain axios: a 401 here must not go through the interceptors below
  const response = await axios.post<IResponse<IAuthRefreshTokenResponse>>(
    `${configs.API_BASE_URL}/v1/auth/refresh-token`,
    { accessToken, refreshToken },
  )
  saveAccessToken(failWithoutStatus(response).data.data.accessToken)
}

let refreshing: Promise<void> | null = null

// Requests failing with 401 at the same time share one refresh call
const refreshAccessToken = () => {
  refreshing ??= requestNewAccessToken().finally(() => {
    refreshing = null
  })
  return refreshing
}

// A network error or a 5xx says nothing about the session, so the user stays logged in
const isSessionOver = (refreshError: unknown) => {
  if (!axios.isAxiosError(refreshError)) return true
  const status = refreshError.response?.status
  return status !== undefined && status < 500
}

axiosApi.interceptors.request.use((config) => {
  const bearer = getBearer()
  if (bearer) config.headers['Authorization'] = bearer
  return config
})

axiosApi.interceptors.response.use(failWithoutStatus)
axiosApi.interceptors.response.use(
  // Files need their headers too, see downloadApi
  (response) => (response.config.responseType === 'blob' ? response : response.data),
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
      return Promise.reject(error)
    }

    const config: RetriedConfig = error.config
    const sentBearer = config.headers['Authorization']
    // Never logged in, so there is no session to renew or to lose
    const isGuest = !sentBearer && !getBearer() && isGuestPath(window.location.pathname)
    if (config.isRetry || config.url === LOGIN_URL || isGuest) return Promise.reject(error)

    // The token may have been renewed while this request was on its way
    const isRenewed = getBearer() && getBearer() !== sentBearer
    if (!isRenewed) {
      try {
        await refreshAccessToken()
      } catch (refreshError) {
        if (isSessionOver(refreshError)) {
          clearSession()
          // Logging out goes to the login page by itself
          if (config.url !== LOGOUT_URL && !isPublicPath(window.location.pathname)) {
            window.location.assign(getLoginUrl())
          }
        }
        return Promise.reject(error)
      }
    }

    config.isRetry = true
    return axiosApi(config)
  },
)

export default axiosApi

// The interceptor returns the body, which axios' own types do not know
export const http = {
  get: <T>(url: string, params?: object) => axiosApi.get<T, IResponse<T>>(url, { params }),
  post: <T>(url: string, body?: object) => axiosApi.post<T, IResponse<T>>(url, body),
  put: <T>(url: string, body?: object) => axiosApi.put<T, IResponse<T>>(url, body),
  patch: <T>(url: string, body?: object) => axiosApi.patch<T, IResponse<T>>(url, body),
  delete: <T>(url: string) => axiosApi.delete<T, IResponse<T>>(url),
}

// The name of the file comes from the Content-Disposition header
export const downloadApi = async (url: string, fallbackName: string) => {
  const { data, headers } = await axiosApi.get<Blob, AxiosResponse<Blob>>(url, {
    responseType: 'blob',
  })
  const disposition = String(headers['content-disposition'] ?? '')
  const name = /filename="?([^";]+)"?/.exec(disposition)?.[1]
  return new File([data], name ?? fallbackName, { type: data.type })
}
