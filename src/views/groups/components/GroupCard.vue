<template>
  <article
    :aria-label="group.name"
    class="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-md"
  >
    <CoverPhoto :src="group.coverPhoto" class="h-24" />
    <div class="flex flex-1 flex-col gap-1.5 p-4 pt-0">
      <GroupAvatar :group="group" :size="64" class="z-10 -mt-8 mb-1 border-4 border-white" />
      <!-- The whole card can be clicked -->
      <router-link
        :to="`/groups/${group.slug}`"
        :title="group.name"
        class="truncate font-bold text-slate-900 after:absolute after:inset-0 after:z-10 hover:underline"
      >
        {{ group.name }}
      </router-link>
      <p
        v-if="group.description"
        class="line-clamp-2 text-sm text-slate-500 [overflow-wrap:anywhere]"
      >
        {{ group.description }}
      </p>
      <p v-if="group.myRole" class="mt-auto pt-1 text-xs font-semibold text-slate-500">
        {{ GROUP_ROLE_LABELS[group.myRole] }}
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
import CoverPhoto from '@/components/common/CoverPhoto.vue'
import type { IMyGroup } from '@/interfaces/groups'
import { GROUP_ROLE_LABELS } from '@/utils/groupRole'

import GroupAvatar from './GroupAvatar.vue'

defineProps<{ group: IMyGroup }>()
</script>
