// Toasts are drawn outside of an open dialog, and must not close it
export const isInToast = (event: Event) => {
  const original = (event as CustomEvent<{ originalEvent?: Event }>).detail?.originalEvent ?? event
  return original.target instanceof Element && !!original.target.closest('[data-sonner-toaster]')
}
