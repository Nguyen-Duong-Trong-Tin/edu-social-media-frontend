import { onScopeDispose, ref, shallowRef, watch } from 'vue'

import type { IResponseSpecification } from '@/interfaces'

interface IPagedListOptions<T> {
  load: (page: number, size: number) => Promise<IResponseSpecification<T[]>>
  keyOf: (item: T) => number
  size?: number
}

// A list with a "show more" button, whose items can also come and go one by one
export const usePagedList = <T>({ load, keyOf, size = 20 }: IPagedListOptions<T>) => {
  const items = shallowRef<T[]>([])
  const hasMore = ref(false)
  const isLoading = ref(true)
  const hasFailed = ref(false)
  // Answers of an older search must not replace newer ones
  let latestRequest: object | null = null

  const fetchPage = async (page: number, startOver: boolean) => {
    const request = {}
    latestRequest = request
    isLoading.value = true
    try {
      const result = await load(page, size)
      if (request !== latestRequest) return
      const kept = startOver ? [] : items.value
      const known = new Set(kept.map(keyOf))
      items.value = [...kept, ...result.items.filter((item) => !known.has(keyOf(item)))]
      hasMore.value = page + 1 < result.totalPages
      hasFailed.value = false
    } catch {
      if (request === latestRequest) hasFailed.value = true
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  const reload = () => fetchPage(0, true)

  // Counted from what is left: removed items moved the next ones to earlier pages
  const loadMore = () => fetchPage(Math.floor(items.value.length / size), false)

  watch(
    () => !items.value.length && hasMore.value && !isLoading.value && !hasFailed.value,
    (isUsedUp) => {
      if (isUsedUp) loadMore()
    },
  )

  const remove = (isRemoved: (item: T) => boolean) => {
    items.value = items.value.filter((item) => !isRemoved(item))
  }

  const prepend = (item: T) => {
    items.value = [item, ...items.value.filter((other) => keyOf(other) !== keyOf(item))]
  }

  reload()
  onScopeDispose(() => {
    latestRequest = null
  })

  return { items, hasMore, isLoading, hasFailed, reload, loadMore, remove, prepend }
}
