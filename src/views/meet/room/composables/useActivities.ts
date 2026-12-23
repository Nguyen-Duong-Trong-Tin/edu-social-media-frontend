import { RoomEvent } from 'livekit-client'
import { ref, watch } from 'vue'
import { toast } from 'vue-sonner'

import {
  askQuestionApi,
  closePollApi,
  createPollApi,
  deletePollApi,
  deleteQuestionApi,
  getPollsApi,
  getQuestionsApi,
  setQuestionAnsweredApi,
  setQuestionHiddenApi,
  toggleQuestionUpvoteApi,
  votePollApi,
} from '@/apis/meetings'
import { useAuth } from '@/composables/useAuth'
import type { IMeetingPoll, IMeetingPollCreate, IMeetingQuestion } from '@/interfaces/meetings'
import { createContext } from '@/utils/context'

import { useMeetingUi } from './useMeetingUi'
import { useMyRole } from './useMyRole'
import { useRoomEvent } from './useRoom'
import { useServerData } from './useRoomData'
import { useVersionedItems } from './useVersionedItems'

type PollData =
  | { type: 'POLL_UPDATED'; data: IMeetingPoll }
  | { type: 'POLL_DELETED'; data: { id: number } }

type QuestionData =
  | { type: 'QUESTION_UPDATED'; data: IMeetingQuestion }
  | { type: 'QUESTION_DELETED'; data: { id: number } }

// What is sent to the whole room does not tell what I chose
const keepMyVote = (poll: IMeetingPoll, { myOptionId }: IMeetingPoll) => ({ ...poll, myOptionId })
const keepMyUpvote = (question: IMeetingQuestion, { upvotedByMe }: IMeetingQuestion) => ({
  ...question,
  upvotedByMe,
})

// Polls and questions of the meeting
export const [provideActivities, useActivities] = createContext('Activities', () => {
  const { code, panel, isGuest } = useMeetingUi()
  const { canModerate } = useMyRole()
  const { currentUser } = useAuth()
  const polls = useVersionedItems(keepMyVote)
  const questions = useVersionedItems(keepMyUpvote)
  // Appeared since their panel was last open
  const newPolls = ref(0)
  const newQuestions = ref(0)
  let isLoaded = false

  watch(panel, (name) => {
    if (name === 'polls') newPolls.value = 0
    if (name === 'questions') newQuestions.value = 0
  })

  const announcePolls = (added: IMeetingPoll[]) => {
    const count = added.filter(
      ({ createdById, status, myOptionId }) =>
        createdById !== currentUser.value?.id && status === 'OPEN' && !myOptionId,
    ).length
    if (!count || panel.value === 'polls') return

    newPolls.value += count
    // Those who come later only see the badge
    if (!isLoaded) return
    toast.info('Có cuộc thăm dò mới', {
      id: 'new-poll',
      action: {
        label: 'Xem',
        onClick: () => {
          panel.value = 'polls'
        },
      },
    })
  }

  const announceQuestions = (added: IMeetingQuestion[]) => {
    if (!isLoaded || panel.value === 'questions') return
    newQuestions.value += added.filter(({ userId }) => userId !== currentUser.value?.id).length
  }

  const loadPolls = async () => announcePolls(await polls.load(() => getPollsApi(code)))
  const loadQuestions = async () =>
    announceQuestions(await questions.load(() => getQuestionsApi(code)))

  const load = async () => {
    if (isGuest) return
    // What is missing then comes with the next change or connection
    await Promise.allSettled([loadPolls(), loadQuestions()])
    isLoaded = true
  }
  // Hosts also get the results and the questions that are hidden from the others
  watch(canModerate, load, { immediate: true })
  // Changes made while the connection was down
  useRoomEvent([RoomEvent.Connected, RoomEvent.Reconnected], load)

  useServerData<PollData>('poll', ({ type, data }) => {
    if (isGuest) return
    if (type === 'POLL_DELETED') {
      polls.drop(data.id)
    } else if (canModerate.value && !data.showResults && data.status === 'OPEN') {
      // The room is not told the results, but hosts may ask for them
      loadPolls().catch(() => undefined)
    } else {
      announcePolls(polls.merge([data], false))
    }
  })

  useServerData<QuestionData>('qa', ({ type, data }) => {
    if (isGuest) return
    if (type === 'QUESTION_DELETED') {
      questions.drop(data.id)
    } else if (!data.hidden) {
      announceQuestions(questions.merge([data], false))
    } else if (canModerate.value) {
      loadQuestions().catch(() => undefined)
    } else {
      questions.drop(data.id, data.version)
    }
  })

  const showPoll = async (request: Promise<{ data: IMeetingPoll }>) => {
    polls.merge([(await request).data], true)
  }
  const showQuestion = async (request: Promise<{ data: IMeetingQuestion }>) => {
    questions.merge([(await request).data], true)
  }

  return {
    // Oldest first
    polls: polls.items,
    questions: questions.items,
    newPolls,
    newQuestions,
    addPoll: (poll: IMeetingPollCreate) => showPoll(createPollApi(code, poll)),
    vote: (id: number, optionId: number) => showPoll(votePollApi(code, id, optionId)),
    closePoll: (id: number) => showPoll(closePollApi(code, id)),
    removePoll: async (id: number) => {
      await deletePollApi(code, id)
      polls.drop(id)
    },
    ask: (content: string) => showQuestion(askQuestionApi(code, content)),
    toggleUpvote: (id: number) => showQuestion(toggleQuestionUpvoteApi(code, id)),
    setAnswered: (id: number, answered: boolean) =>
      showQuestion(setQuestionAnsweredApi(code, id, answered)),
    setHidden: (id: number, hidden: boolean) =>
      showQuestion(setQuestionHiddenApi(code, id, hidden)),
    removeQuestion: async (id: number) => {
      await deleteQuestionApi(code, id)
      questions.drop(id)
    },
  }
})
