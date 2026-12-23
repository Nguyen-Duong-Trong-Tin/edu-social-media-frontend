<template>
  <section :aria-label="title" class="mb-8">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-extrabold text-slate-900">{{ title }}</h2>
      <slot name="extra" />
    </div>

    <slot />

    <LoadingSpinner v-if="isLoading" class="py-6" />
    <LoadError v-else-if="hasFailed" @retry="emit('retry')" />
    <EmptyState v-else-if="isEmpty" :text="emptyText" />
    <div v-else-if="hasMore" class="mt-4 text-center">
      <Button variant="outline" class="px-4" @click="emit('loadMore')">Xem thêm</Button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'

import EmptyState from './EmptyState.vue'
import LoadError from './LoadError.vue'
import LoadingSpinner from './LoadingSpinner.vue'

// A titled list with its loading, empty and failed states
defineProps<{
  title: string
  isEmpty: boolean
  emptyText: string
  isLoading: boolean
  hasFailed: boolean
  hasMore?: boolean
}>()
const emit = defineEmits<{ retry: []; loadMore: [] }>()
</script>
