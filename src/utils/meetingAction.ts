import { toast } from 'vue-sonner'

import { getMeetingErrorMessage } from './meetingError'

// Runs something that the backend may refuse, and tells why. Resolves to whether it worked
export const tryMeetingAction = async (
  action: () => Promise<unknown>,
  fallback = 'Không thực hiện được',
) => {
  try {
    await action()
    return true
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, fallback))
    return false
  }
}
