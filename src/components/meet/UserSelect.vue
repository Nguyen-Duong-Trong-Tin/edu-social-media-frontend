<template>
  <PopoverRoot :open="isOpen" @update:open="isOpen = $event">
    <PopoverAnchor as-child>
      <div
        class="flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-white px-1.5 py-1 shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
        @mousedown.self.prevent="input?.focus()"
      >
        <RemovableChip
          v-for="user in users"
          :key="user.id"
          :label="user.fullName"
          @remove="remove(user.id)"
        >
          <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="18" />
        </RemovableChip>
        <input
          :id="id"
          ref="input"
          v-model="text"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autocomplete="off"
          :aria-label="label"
          :aria-expanded="isOpen"
          :aria-controls="listId"
          :aria-activedescendant="active ? optionId(active.id) : undefined"
          :placeholder="users.length ? undefined : placeholder"
          class="h-6 min-w-24 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
          @input="onInput"
          @click="isOpen = true"
          @blur="isOpen = false"
          @keydown="onKeydown"
        />
      </div>
    </PopoverAnchor>
    <PopoverPortal :to="portalTarget">
      <!-- The focus stays in the field -->
      <PopoverContent
        align="start"
        :side-offset="4"
        :collision-padding="8"
        class="z-50 w-[var(--reka-popover-trigger-width)] rounded-xl border border-slate-100 bg-white p-1 font-hanken text-sm text-slate-800 shadow-lg dark:border-border dark:bg-popover dark:text-popover-foreground"
        @open-auto-focus.prevent
        @close-auto-focus.prevent
        @interact-outside.prevent
        @mousedown.prevent
      >
        <LoadingSpinner v-if="isLoading" :size="20" class="py-3" />
        <p v-else-if="!options.length" class="px-3 py-2 text-slate-500 dark:text-muted-foreground">
          {{ isTooShort ? 'Nhập ít nhất 2 ký tự để tìm' : 'Không tìm thấy ai' }}
        </p>
        <ul
          :id="listId"
          role="listbox"
          aria-label="Người tìm thấy"
          class="max-h-64 overflow-y-auto"
        >
          <li
            v-for="(user, index) in options"
            :id="optionId(user.id)"
            :key="user.id"
            role="option"
            :aria-selected="index === activeIndex"
            class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5"
            :class="{ 'bg-slate-100 dark:bg-muted': index === activeIndex }"
            @mousemove="activeIndex = index"
            @click="pick(user)"
          >
            <UserAvatar :user-id="user.id" :name="user.fullName" :avatar="user.avatar" :size="24" />
            <span class="min-w-0 flex-1 truncate">{{ user.fullName }}</span>
            <!-- Not also picked for the invitation -->
            <Button
              v-if="canCall"
              variant="outline"
              size="xs"
              :aria-label="`Gọi ${user.fullName}`"
              @click.stop="emit('call', user)"
            >
              Gọi
            </Button>
          </li>
        </ul>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<script setup lang="ts">
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from 'reka-ui'
import { computed, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'

import { searchUsersApi } from '@/apis/users'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import RemovableChip from '@/components/common/RemovableChip.vue'
import UserAvatar from '@/components/common/UserAvatar.vue'
import { Button } from '@/components/ui/button'
import { usePortalTarget } from '@/composables/usePortalTarget'
import type { ICallee } from '@/interfaces/meetings'

const SEARCH_DELAY_MS = 300
const MIN_LENGTH = 2

// Picks several people by searching them
withDefaults(
  defineProps<{
    id?: string
    // When there is no <label> for the id
    label?: string
    placeholder?: string
    // Adds a button to call a person right away
    canCall?: boolean
  }>(),
  { id: undefined, label: undefined, placeholder: 'Nhập tên hoặc email' },
)
const users = defineModel<ICallee[]>({ required: true })
const emit = defineEmits<{ call: [user: ICallee] }>()

const portalTarget = usePortalTarget()
const listId = useId()
const optionId = (userId: number) => `${listId}-${userId}`

const input = useTemplateRef('input')
const text = ref('')
const found = shallowRef<ICallee[]>([])
const isLoading = ref(false)
const isOpen = ref(false)
const activeIndex = ref(0)

const query = computed(() => text.value.trim())
const isTooShort = computed(() => query.value.length < MIN_LENGTH)
const options = computed(() =>
  found.value.filter(({ id }) => !users.value.some((user) => user.id === id)),
)
const active = computed(() => (isOpen.value ? options.value[activeIndex.value] : undefined))

watch(query, (q, _, onCleanup) => {
  activeIndex.value = 0
  isLoading.value = !isTooShort.value
  if (isTooShort.value) {
    found.value = []
    return
  }

  // A slow answer to an older query must not replace the newer one
  let isOutdated = false
  const timeout = window.setTimeout(async () => {
    const result = await searchUsersApi(q).then(
      ({ data }) => data,
      () => [],
    )
    if (isOutdated) return
    found.value = result
    isLoading.value = false
  }, SEARCH_DELAY_MS)
  onCleanup(() => {
    isOutdated = true
    window.clearTimeout(timeout)
  })
})

const pick = ({ id, fullName, avatar }: ICallee) => {
  users.value = [...users.value, { id, fullName, avatar }]
  text.value = ''
  isOpen.value = false
}

const onInput = (event: Event) => {
  isOpen.value = true
  // v-model leaves out the word still being composed, which on phones is every last word
  text.value = (event.target as HTMLInputElement).value
}

const remove = (userId: number) => {
  users.value = users.value.filter(({ id }) => id !== userId)
  input.value?.focus()
}

const onKeydown = (event: KeyboardEvent) => {
  // Enter also ends the composition of a Vietnamese word
  if (event.isComposing) return

  const last = users.value.at(-1)
  if (event.key === 'Backspace' && !text.value && last) {
    remove(last.id)
  } else if (event.key === 'Enter' && isOpen.value) {
    // Not sending the form either
    event.preventDefault()
    if (active.value) pick(active.value)
  } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault()
    const count = options.value.length
    if (isOpen.value && count) {
      activeIndex.value = (activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
    }
    isOpen.value = true
  }
}
</script>
