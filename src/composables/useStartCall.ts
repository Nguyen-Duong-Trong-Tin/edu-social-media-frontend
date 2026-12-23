import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { createInstantCallApi } from '@/apis/meetings'
import type { ICallee } from '@/interfaces/meetings'
import { getMeetingErrorMessage } from '@/utils/meetingError'

// Creates a meeting and calls people into it
export const useStartCall = () => {
  const router = useRouter()
  const isStarting = ref(false)

  const startCall = async (people: ICallee[]) => {
    if (isStarting.value) return
    isStarting.value = true
    try {
      // Plain copies: the browser cannot keep reactive objects in its history
      const callees = people.map(({ id, fullName, avatar }) => ({ id, fullName, avatar }))
      const userIds = callees.map(({ id }) => id)
      const { data } = await createInstantCallApi({ userIds })
      // The meeting page calls them once the caller is in the room
      router.push({
        path: `/meet/${data.code}`,
        query: { autojoin: '1', ring: userIds.join(',') },
        state: { callees },
      })
    } catch (error) {
      toast.error(getMeetingErrorMessage(error, 'Không gọi được'))
    } finally {
      isStarting.value = false
    }
  }

  return { startCall, isStarting }
}
