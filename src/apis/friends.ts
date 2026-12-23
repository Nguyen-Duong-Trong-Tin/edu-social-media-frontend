import type { IResponseSpecification, ISpecification } from '@/interfaces'
import type {
  IBlockedUser,
  IFriend,
  IFriendRequest,
  IFriendRequestCount,
  IFriendsFind,
  IFriendSuggestion,
  IRelationship,
} from '@/interfaces/friends'
import type { IUserBrief } from '@/interfaces/users'

import { http } from '.'

const FRIENDS = 'v1/friends'
const REQUESTS = 'v1/friend-requests'
const BLOCKS = 'v1/blocks'

export const getFriendsApi = (params: IFriendsFind = {}) =>
  http.get<IResponseSpecification<IFriend[]>>(FRIENDS, params)

export const unfriendApi = (userId: number) => http.delete<null>(`${FRIENDS}/${userId}`)

export const getMutualFriendsApi = (userId: number, params: Partial<ISpecification> = {}) =>
  http.get<IResponseSpecification<IUserBrief[]>>(`${FRIENDS}/mutual/${userId}`, params)

export const getRelationshipApi = (userId: number) =>
  http.get<IRelationship>(`${FRIENDS}/relationship/${userId}`)

/** At most 50 users. Those who are blocked, in either direction, are missing from the result. */
export const getRelationshipsApi = (userIds: number[]) =>
  http.get<IRelationship[]>(`${FRIENDS}/relationships`, { userIds: userIds.join(',') })

export const getReceivedRequestsApi = (params: Partial<ISpecification> = {}) =>
  http.get<IResponseSpecification<IFriendRequest[]>>(`${REQUESTS}/received`, params)

export const getSentRequestsApi = (params: Partial<ISpecification> = {}) =>
  http.get<IResponseSpecification<IFriendRequest[]>>(`${REQUESTS}/sent`, params)

export const getRequestCountApi = () => http.get<IFriendRequestCount>(`${REQUESTS}/count`)

/** Accepts the request of the other user when there is one. */
export const sendFriendRequestApi = (userId: number) =>
  http.post<IRelationship>(REQUESTS, { userId })

export const cancelFriendRequestApi = (id: number) => http.delete<null>(`${REQUESTS}/${id}`)

export const acceptFriendRequestApi = (id: number) =>
  http.post<IRelationship>(`${REQUESTS}/${id}/accept`)

export const declineFriendRequestApi = (id: number) => http.post<null>(`${REQUESTS}/${id}/decline`)

/** 50 at most. */
export const getSuggestionsApi = (limit = 20) =>
  http.get<IFriendSuggestion[]>(`${FRIENDS}/suggestions`, { limit })

export const dismissSuggestionApi = (userId: number) =>
  http.post<null>(`${FRIENDS}/suggestions/${userId}/dismiss`)

export const getBlockedUsersApi = (params: Partial<ISpecification> = {}) =>
  http.get<IResponseSpecification<IBlockedUser[]>>(BLOCKS, params)

export const blockUserApi = (userId: number) => http.post<null>(BLOCKS, { userId })

export const unblockUserApi = (userId: number) => http.delete<null>(`${BLOCKS}/${userId}`)
