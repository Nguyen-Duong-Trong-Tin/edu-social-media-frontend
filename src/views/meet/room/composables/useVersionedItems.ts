import { shallowRef } from 'vue'

interface IVersioned {
  id: number
  version: number
}

// Items that arrive in answers and in messages to the room, in any order. An older state never
// replaces a newer one, and what was deleted stays deleted. `keepMine` puts what only answers tell,
// such as my vote, into another state of the same item
export const useVersionedItems = <T extends IVersioned>(keepMine: (item: T, mine: T) => T) => {
  const items = shallowRef<T[]>([])
  const versions = new Map<number, number>()

  // Returns the ones never seen before
  const merge = (incoming: T[], isAnswer: boolean) => {
    const known = new Map(versions)
    const next = new Map(items.value.map((item) => [item.id, item]))
    for (const item of incoming) {
      const { id, version } = item
      const knownVersion = known.get(id) ?? 0
      const current = next.get(id)
      versions.set(id, Math.max(version, knownVersion))
      if (!current) {
        if (version > knownVersion) next.set(id, item)
      } else if (isAnswer) {
        next.set(id, version >= current.version ? item : keepMine(current, item))
      } else if (version > current.version) {
        next.set(id, keepMine(item, current))
      }
    }
    items.value = [...next.values()].sort((a, b) => a.id - b.id)
    return incoming.filter(({ id }) => !known.has(id))
  }

  const remove = (id: number) => {
    items.value = items.value.filter((item) => item.id !== id)
  }

  // With a version, a later state brings the item back
  const drop = (id: number, version = Infinity) => {
    if (version < (versions.get(id) ?? 0)) return
    versions.set(id, version)
    remove(id)
  }

  // Loads all items, and removes those that are gone
  const load = async (request: () => Promise<{ data: T[] }>) => {
    const before = new Map(versions)
    const { data } = await request()
    before.forEach((version, id) => {
      const isGone = !data.some((item) => item.id === id)
      // Unless it changed in the meantime
      if (isGone && versions.get(id) === version) remove(id)
    })
    return merge(data, true)
  }

  return { items, merge, drop, load }
}
