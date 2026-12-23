import { ref } from 'vue'

export interface IConfirmation {
  title: string
  description?: string
  confirmText: string
  cancelText?: string
  dangerous?: boolean
  action: () => Promise<unknown> | void
}

// One ConfirmDialog for several questions: <ConfirmDialog v-model:open="isOpen" v-bind="confirmation" />
export const useConfirmation = () => {
  const isOpen = ref(false)
  const confirmation = ref<IConfirmation>({ title: '', confirmText: '', action: () => {} })

  const ask = (value: IConfirmation) => {
    confirmation.value = value
    isOpen.value = true
  }

  return { isOpen, confirmation, ask }
}
