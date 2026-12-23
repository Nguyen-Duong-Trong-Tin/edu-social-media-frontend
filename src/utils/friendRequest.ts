import { acceptFriendRequestApi, declineFriendRequestApi, getRelationshipApi } from '@/apis/friends'
import { notifyRelationshipChange } from '@/composables/useRelationshipChange'
import type { IFriendRequest } from '@/interfaces/friends'

// Everything on the page that shows this person is told too
export const answerFriendRequest = async ({ id, user }: IFriendRequest, accept: boolean) => {
  const { data } = accept
    ? await acceptFriendRequestApi(id)
    : await declineFriendRequestApi(id).then(() => getRelationshipApi(user.id))
  notifyRelationshipChange(data)
}
