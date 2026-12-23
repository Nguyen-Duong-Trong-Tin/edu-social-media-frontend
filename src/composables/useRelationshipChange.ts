import { onScopeDispose } from 'vue'

import type { IRelationship } from '@/interfaces/friends'

type Handler = (relationship: IRelationship) => void

const handlers = new Set<Handler>()

// Call it after changing a relationship in this tab: the backend only tells the other person
export const notifyRelationshipChange = (relationship: IRelationship) =>
  [...handlers].forEach((handler) => handler(relationship))

// Runs when the current user changed a relationship anywhere on the page
export const useRelationshipChange = (handler: Handler) => {
  handlers.add(handler)
  onScopeDispose(() => handlers.delete(handler))
}
