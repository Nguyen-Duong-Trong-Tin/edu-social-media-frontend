import { injectLocal, provideLocal } from '@vueuse/core'
import type { InjectionKey } from 'vue'

// State that a component makes for itself and for everything below it:
// const [provideChat, useChat] = createContext('Chat', () => ({ … }))
export const createContext = <T extends object, A extends unknown[]>(
  name: string,
  create: (...args: A) => T,
) => {
  const key: InjectionKey<T> = Symbol(name)

  const provideContext = (...args: A) => {
    const value = create(...args)
    provideLocal(key, value)
    return value
  }

  const useContext = () => {
    const value = injectLocal(key, null)
    if (!value) throw new Error(`Nothing above this component provides ${name}`)
    return value
  }

  return [provideContext, useContext] as const
}
