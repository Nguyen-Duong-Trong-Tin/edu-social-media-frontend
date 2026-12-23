import { computed, inject, provide } from 'vue'
import type { InjectionKey, Ref } from 'vue'

const PORTAL_TARGET: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('PortalTarget')

// Dialogs and menus of everything below this component are drawn in the element instead of at the
// end of the page, so that they take its colours
export const providePortalTarget = (element: Readonly<Ref<HTMLElement | null>>) =>
  provide(PORTAL_TARGET, element)

export const usePortalTarget = () => {
  const element = inject(PORTAL_TARGET, null)
  return computed(() => element?.value ?? undefined)
}
