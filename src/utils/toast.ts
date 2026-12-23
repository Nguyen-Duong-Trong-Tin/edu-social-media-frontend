import { toast } from 'vue-sonner'

// Toasts are drawn outside of an open dialog, and must not close it
export const isInToast = (event: Event) => {
  const original = (event as CustomEvent<{ originalEvent?: Event }>).detail?.originalEvent ?? event
  return original.target instanceof Element && !!original.target.closest('[data-sonner-toaster]')
}

const shownIds = new Map<string, string>()
let lastNumber = 0

export const dismissToast = (key: string) => {
  const id = shownIds.get(key)
  if (id) toast.dismiss(id)
  shownIds.delete(key)
}

// Id for a new toast. The one shown before with the same key goes away, so that they do not pile up
export const replaceToast = (key: string) => {
  dismissToast(key)
  const id = `${key}-${++lastNumber}`
  shownIds.set(key, id)
  return id
}
