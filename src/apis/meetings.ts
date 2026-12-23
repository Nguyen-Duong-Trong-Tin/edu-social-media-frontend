import type { IResponseSpecification, ISpecification } from '@/interfaces'
import type {
  IBreakoutRoom,
  IGuestAdmission,
  IGuestRequest,
  IMeeting,
  IMeetingAttendance,
  IMeetingCreate,
  IMeetingDetail,
  IMeetingFind,
  IMeetingInvitee,
  IMeetingJoin,
  IMeetingJoinRequest,
  IMeetingPublicInfo,
  IMeetingMessage,
  IMeetingNotes,
  IMeetingPoll,
  IMeetingPollCreate,
  IMeetingQuestion,
  IMeetingRecording,
  IMeetingSession,
  IMeetingUpdate,
  IPlaybackUrl,
  ITranscriptSegment,
  ITranscriptSegmentCreate,
  MeetingTrackSource,
} from '@/interfaces/meetings'

import { downloadApi, http } from '.'

const BASE = 'v1/meetings'

/* Meeting */

export const createMeetingApi = (dto: IMeetingCreate) => http.post<IMeeting>(BASE, dto)

export const findMeetingsApi = (params: IMeetingFind) =>
  http.get<IResponseSpecification<IMeeting[]>>(BASE, params)

export const getMeetingApi = (code: string) => http.get<IMeetingDetail>(`${BASE}/${code}`)

export const updateMeetingApi = (code: string, dto: IMeetingUpdate) =>
  http.patch<IMeeting>(`${BASE}/${code}`, dto)

export const deleteMeetingApi = (code: string) => http.delete<null>(`${BASE}/${code}`)

export const joinMeetingApi = (code: string) => http.post<IMeetingJoin>(`${BASE}/${code}/join`)

export const endMeetingApi = (code: string) => http.post<null>(`${BASE}/${code}/end`)

/* Sessions and attendance */

export const getMeetingSessionsApi = (code: string) =>
  http.get<IMeetingSession[]>(`${BASE}/${code}/sessions`)

export const findGroupSessionsApi = (groupId: number, params?: Partial<ISpecification>) =>
  http.get<IResponseSpecification<IMeetingSession[]>>('v1/meeting-sessions', { groupId, ...params })

export const getAttendanceApi = (code: string, sessionId: number) =>
  http.get<IMeetingAttendance[]>(`${BASE}/${code}/sessions/${sessionId}/attendance`)

export const exportAttendanceApi = (code: string, sessionId: number) =>
  downloadApi(`${BASE}/${code}/sessions/${sessionId}/attendance/export`, `diem-danh-${code}.csv`)

/* Waiting room */

export const createJoinRequestApi = (code: string) =>
  http.post<IMeetingJoinRequest>(`${BASE}/${code}/join-requests`)

export const getMyJoinRequestApi = (code: string) =>
  http.get<IMeetingJoinRequest | null>(`${BASE}/${code}/join-requests/me`)

export const cancelJoinRequestApi = (code: string) =>
  http.delete<null>(`${BASE}/${code}/join-requests/me`)

export const getJoinRequestsApi = (code: string) =>
  http.get<IMeetingJoinRequest[]>(`${BASE}/${code}/join-requests`)

export const approveJoinRequestApi = (code: string, userId: number) =>
  http.post<IMeetingJoinRequest>(`${BASE}/${code}/join-requests/${userId}/approve`)

export const denyJoinRequestApi = (code: string, userId: number) =>
  http.post<IMeetingJoinRequest>(`${BASE}/${code}/join-requests/${userId}/deny`)

export const approveAllJoinRequestsApi = (code: string) =>
  http.post<IMeetingJoinRequest[]>(`${BASE}/${code}/join-requests/approve-all`)

/* Host controls */

export const muteParticipantApi = (
  code: string,
  userId: number,
  source: MeetingTrackSource = 'MICROPHONE',
) => http.post<null>(`${BASE}/${code}/participants/${userId}/mute`, { source })

export const muteAllApi = (code: string) => http.post<null>(`${BASE}/${code}/mute-all`)

export const removeParticipantApi = (code: string, userId: number) =>
  http.post<null>(`${BASE}/${code}/participants/${userId}/remove`)

export const addCoHostApi = (code: string, userId: number) =>
  http.put<null>(`${BASE}/${code}/co-hosts/${userId}`)

export const removeCoHostApi = (code: string, userId: number) =>
  http.delete<null>(`${BASE}/${code}/co-hosts/${userId}`)

export const setHandApi = (code: string, raised: boolean) =>
  http.post<null>(`${BASE}/${code}/hand`, { raised })

export const lowerHandApi = (code: string, userId: number) =>
  http.post<null>(`${BASE}/${code}/participants/${userId}/lower-hand`)

export const lowerAllHandsApi = (code: string) => http.post<null>(`${BASE}/${code}/lower-all-hands`)

/* Invitations and calls */

export const inviteToMeetingApi = (code: string, dto: { userIds?: number[]; emails?: string[] }) =>
  http.post<IMeetingInvitee[]>(`${BASE}/${code}/invitations`, dto)

export const getInviteesApi = (code: string) =>
  http.get<IMeetingInvitee[]>(`${BASE}/${code}/invitees`)

export const removeInviteeApi = (code: string, userId: number) =>
  http.delete<null>(`${BASE}/${code}/invitees/${userId}`)

export const createInstantCallApi = (dto: { userIds: number[]; title?: string }) =>
  http.post<IMeeting>(`${BASE}/instant-call`, dto)

export const ringUsersApi = (code: string, userIds: number[]) =>
  http.post<null>(`${BASE}/${code}/ring`, { userIds })

/** Without userIds, stops calling everyone the caller is calling. */
export const cancelRingApi = (code: string, userIds?: number[]) =>
  http.post<null>(`${BASE}/${code}/ring/cancel`, { userIds })

export const declineRingApi = (code: string) => http.post<null>(`${BASE}/${code}/ring/decline`)

/* Chat */

export const getMeetingMessagesApi = (code: string) =>
  http.get<IMeetingMessage[]>(`${BASE}/${code}/messages`, { limit: 200 })

export const sendMeetingMessageApi = (code: string, content: string) =>
  http.post<IMeetingMessage>(`${BASE}/${code}/messages`, { content })

export const deleteMeetingMessageApi = (code: string, id: number) =>
  http.delete<null>(`${BASE}/${code}/messages/${id}`)

/* Recordings */

export const startRecordingApi = (code: string) =>
  http.post<IMeetingRecording>(`${BASE}/${code}/recordings`)

export const stopRecordingApi = (code: string) =>
  http.post<IMeetingRecording>(`${BASE}/${code}/recordings/stop`)

export const getMeetingRecordingsApi = (code: string, sessionId?: number) =>
  http.get<IMeetingRecording[]>(`${BASE}/${code}/recordings`, { sessionId })

export const getRecordingPlaybackUrlApi = (id: number, download = false) =>
  http.get<IPlaybackUrl>(`v1/meeting-recordings/${id}/playback-url`, { download })

export const deleteRecordingApi = (id: number) => http.delete<null>(`v1/meeting-recordings/${id}`)

/* Captions, transcript and notes */

export const setCaptionsApi = (code: string, enabled: boolean) =>
  http.post<null>(`${BASE}/${code}/captions`, { enabled })

export const startTranscriptApi = (code: string) =>
  http.post<null>(`${BASE}/${code}/transcript/start`)

export const stopTranscriptApi = (code: string) =>
  http.post<null>(`${BASE}/${code}/transcript/stop`)

export const sendTranscriptSegmentsApi = (code: string, segments: ITranscriptSegmentCreate[]) =>
  http.post<null>(`${BASE}/${code}/transcript-segments`, { segments })

export const getTranscriptApi = (code: string, sessionId: number) =>
  http.get<ITranscriptSegment[]>(`${BASE}/${code}/sessions/${sessionId}/transcript`)

export const exportTranscriptApi = (code: string, sessionId: number) =>
  downloadApi(`${BASE}/${code}/sessions/${sessionId}/transcript/export`, `ban-chep-loi-${code}.txt`)

export const enableNotesApi = (code: string) => http.post<null>(`${BASE}/${code}/notes/enable`)

/** Null when nobody asked for notes of that session. */
export const getNotesApi = (code: string, sessionId: number) =>
  http.get<IMeetingNotes | null>(`${BASE}/${code}/sessions/${sessionId}/notes`)

export const generateNotesApi = (code: string, sessionId: number) =>
  http.post<IMeetingNotes>(`${BASE}/${code}/sessions/${sessionId}/notes`)

/* Polls and questions */

export const getPollsApi = (code: string) => http.get<IMeetingPoll[]>(`${BASE}/${code}/polls`)

export const createPollApi = (code: string, poll: IMeetingPollCreate) =>
  http.post<IMeetingPoll>(`${BASE}/${code}/polls`, poll)

export const votePollApi = (code: string, id: number, optionId: number) =>
  http.post<IMeetingPoll>(`${BASE}/${code}/polls/${id}/vote`, { optionId })

export const closePollApi = (code: string, id: number) =>
  http.post<IMeetingPoll>(`${BASE}/${code}/polls/${id}/close`)

export const deletePollApi = (code: string, id: number) =>
  http.delete<null>(`${BASE}/${code}/polls/${id}`)

export const exportPollsApi = (code: string, sessionId: number) =>
  downloadApi(`${BASE}/${code}/sessions/${sessionId}/polls/export`, `binh-chon-${code}.csv`)

export const getQuestionsApi = (code: string) =>
  http.get<IMeetingQuestion[]>(`${BASE}/${code}/questions`)

export const askQuestionApi = (code: string, content: string) =>
  http.post<IMeetingQuestion>(`${BASE}/${code}/questions`, { content })

/** Upvotes, or takes the upvote back. */
export const toggleQuestionUpvoteApi = (code: string, id: number) =>
  http.post<IMeetingQuestion>(`${BASE}/${code}/questions/${id}/upvote`)

export const setQuestionAnsweredApi = (code: string, id: number, value: boolean) =>
  http.post<IMeetingQuestion>(`${BASE}/${code}/questions/${id}/answered`, { value })

export const setQuestionHiddenApi = (code: string, id: number, value: boolean) =>
  http.post<IMeetingQuestion>(`${BASE}/${code}/questions/${id}/hide`, { value })

export const deleteQuestionApi = (code: string, id: number) =>
  http.delete<null>(`${BASE}/${code}/questions/${id}`)

/** Suggests how to split the people in the main room. Nothing is saved. */
export const shuffleBreakoutsApi = (code: string, roomCount: number) =>
  http.post<Pick<IBreakoutRoom, 'name' | 'members'>[]>(`${BASE}/${code}/breakouts/shuffle`, {
    roomCount,
  })

export const openBreakoutsApi = (
  code: string,
  rooms: { name: string; userIds: number[] }[],
  durationMinutes: number | null,
) => http.post<IBreakoutRoom[]>(`${BASE}/${code}/breakouts`, { rooms, durationMinutes })

export const getBreakoutsApi = (code: string) =>
  http.get<IBreakoutRoom[]>(`${BASE}/${code}/breakouts`)

export const joinBreakoutApi = (code: string, id: number) =>
  http.post<IMeetingJoin>(`${BASE}/${code}/breakouts/${id}/join`)

export const closeBreakoutsApi = (code: string) =>
  http.post<null>(`${BASE}/${code}/breakouts/close`)

export const askBreakoutHelpApi = (code: string) =>
  http.post<null>(`${BASE}/${code}/breakouts/help`)

/* Guests, who have no account but a secret key */

export const getMeetingPublicInfoApi = (code: string) =>
  http.get<IMeetingPublicInfo>(`${BASE}/${code}/public-info`)

export const createGuestRequestApi = (code: string, displayName: string) =>
  http.post<IGuestAdmission>(`${BASE}/${code}/guest-requests`, { displayName })

export const getGuestRequestApi = (code: string, guestKey: string) =>
  http.get<IGuestAdmission>(`${BASE}/${code}/guest-requests/${guestKey}`)

export const cancelGuestRequestApi = (code: string, guestKey: string) =>
  http.delete<null>(`${BASE}/${code}/guest-requests/${guestKey}`)

/* The same guests, for the hosts */

export const getGuestRequestsApi = (code: string) =>
  http.get<IGuestRequest[]>(`${BASE}/${code}/guest-requests`)

export const approveGuestApi = (code: string, id: number) =>
  http.post<IGuestRequest>(`${BASE}/${code}/guest-requests/${id}/approve`)

export const denyGuestApi = (code: string, id: number) =>
  http.post<IGuestRequest>(`${BASE}/${code}/guest-requests/${id}/deny`)

export const muteGuestApi = (code: string, id: number, source: MeetingTrackSource) =>
  http.post<null>(`${BASE}/${code}/guest-requests/${id}/mute`, { source })

export const removeGuestApi = (code: string, id: number) =>
  http.post<null>(`${BASE}/${code}/guest-requests/${id}/remove`)
