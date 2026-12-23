import { deleteCookie, getCookie, setCookie } from './cookie'

// Same lifetime as the refresh token issued by the backend
const SESSION_DAYS = 7

export const LOGIN_PATH = '/login'
const PUBLIC_PATHS = [LOGIN_PATH, '/register']

export const getAccessToken = () => getCookie('accessToken')
export const getRefreshToken = () => getCookie('refreshToken')

export const saveAccessToken = (accessToken: string) =>
  setCookie('accessToken', accessToken, SESSION_DAYS)

export const saveSession = (accessToken: string, refreshToken: string) => {
  saveAccessToken(accessToken)
  setCookie('refreshToken', refreshToken, SESSION_DAYS)
}

export const clearSession = () => {
  // The last three were written by older versions
  ;['accessToken', 'refreshToken', 'email', 'userName', 'role'].forEach(deleteCookie)
}

export const isPublicPath = (pathname: string) => PUBLIC_PATHS.includes(pathname)

// Pages that people without an account may be on, with requests failing that need one
export const isGuestPath = (pathname: string) => pathname.startsWith('/meet/')

// Brings the user back to the page they are on now
export const getLoginUrl = () => {
  const { pathname, search, hash } = window.location
  return `${LOGIN_PATH}?redirect=${encodeURIComponent(pathname + search + hash)}`
}

// Only paths inside this app are accepted, anything else falls back to "/". The path is normalized
// by URL first because browsers read "/\evil.com" and "/<tab>/evil.com" as "//evil.com"
export const getSafeRedirect = (redirect: unknown) => {
  if (typeof redirect !== 'string' || !redirect.startsWith('/')) return '/'

  try {
    const url = new URL(redirect, window.location.origin)
    const path = url.pathname + url.search + url.hash
    const isOutside = url.origin !== window.location.origin || path.startsWith('//')
    return isOutside || isPublicPath(url.pathname) ? '/' : path
  } catch {
    return '/'
  }
}
