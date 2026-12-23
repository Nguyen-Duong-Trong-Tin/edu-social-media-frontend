<template>
  <main class="mx-auto w-full max-w-[1280px] flex-grow px-4 py-6 sm:px-6 md:py-8">
    <h1 class="mb-4 text-2xl font-extrabold text-slate-900">Nhóm của tôi</h1>

    <LoadingSpinner v-if="isLoading" class="py-10" />
    <LoadError v-else-if="hasFailed" @retry="load" />
    <EmptyState v-else-if="!groups.length" text="Bạn chưa tham gia nhóm nào" />
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <GroupCard v-for="group in groups" :key="group.id" :group="group" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'

import { getMyGroupsApi } from '@/apis/groups'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadError from '@/components/common/LoadError.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { IMyGroup } from '@/interfaces/groups'

import GroupCard from './components/GroupCard.vue'

const groups = shallowRef<IMyGroup[]>([])
const isLoading = ref(true)
const hasFailed = ref(false)

const load = async () => {
  isLoading.value = true
  hasFailed.value = false
  try {
    groups.value = (await getMyGroupsApi()).data
  } catch {
    hasFailed.value = true
  } finally {
    isLoading.value = false
  }
}
load()
</script>
