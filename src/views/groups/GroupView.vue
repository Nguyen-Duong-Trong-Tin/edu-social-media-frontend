<template>
  <PageMessage
    v-if="error === 'missing'"
    title="Nhóm này không khả dụng"
    text="Liên kết có thể đã hỏng, hoặc nhóm đã bị gỡ."
  >
    <Button as-child class="px-4"><router-link to="/groups">Nhóm của tôi</router-link></Button>
  </PageMessage>
  <PageMessage v-else-if="error" title="Không tải được nhóm" :icon="CloudAlert">
    <Button variant="outline" class="px-4" @click="load">Thử lại</Button>
  </PageMessage>
  <LoadingSpinner v-else-if="!group" class="py-20" :size="40" />

  <TabsRoot
    v-else
    :key="group.id"
    as="main"
    default-value="meetings"
    class="flex flex-grow flex-col bg-[#f0f2f5]"
  >
    <div class="border-b border-slate-200 bg-white shadow-sm">
      <div class="mx-auto w-full max-w-[1095px]">
        <CoverPhoto :src="group.coverPhoto" class="h-[140px] rounded-b-xl md:h-[260px]" />

        <div
          class="flex flex-col items-center gap-4 px-4 pb-5 text-center sm:px-8 md:flex-row md:items-start md:gap-6 md:text-left"
        >
          <GroupAvatar
            :group="group"
            :size="128"
            class="z-10 -mt-16 border-4 border-white shadow-lg md:-mt-10"
          />
          <div class="min-w-0 max-w-full flex-1 space-y-1 md:pt-4">
            <h1
              class="text-3xl font-extrabold tracking-tight text-slate-900 [overflow-wrap:anywhere]"
            >
              {{ group.name }}
            </h1>
            <p v-if="roleLabel" class="text-sm font-semibold text-slate-500">{{ roleLabel }}</p>
            <p
              v-if="group.description"
              class="whitespace-pre-line pt-1 text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere]"
            >
              {{ group.description }}
            </p>
          </div>
          <Button
            v-if="group.myRole !== 'OWNER'"
            variant="outline"
            class="shrink-0 px-4 md:mt-5"
            @click="isReporting = true"
          >
            <AppIcon name="flag" :size="18" />
            Báo cáo nhóm
          </Button>
        </div>

        <TabsList
          aria-label="Nội dung của nhóm"
          class="mx-4 flex gap-1 border-t border-slate-200 sm:mx-8"
        >
          <TabsTrigger
            value="meetings"
            class="border-b-4 border-transparent px-4 py-3 text-sm font-bold text-slate-500 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
          >
            Họp
          </TabsTrigger>
        </TabsList>
      </div>
    </div>

    <TabsContent
      value="meetings"
      class="mx-auto w-full max-w-[1095px] px-4 py-6 outline-none sm:px-8"
    >
      <GroupMeetings v-if="isMemberOf(group)" :group="group" />
      <EmptyState v-else text="Bạn cần là thành viên của nhóm để xem các cuộc họp" :icon="Lock" />
    </TabsContent>

    <ReportDialog
      v-model:open="isReporting"
      target-type="GROUP"
      :target-id="group.id"
      :name="group.name"
    />
  </TabsRoot>
</template>

<script setup lang="ts">
import { CloudAlert, Lock } from '@lucide/vue'
import axios from 'axios'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { computed, ref, shallowRef, watch } from 'vue'

import { getGroupBySlugApi } from '@/apis/groups'
import ReportDialog from '@/components/app/ReportDialog.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import CoverPhoto from '@/components/common/CoverPhoto.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import PageMessage from '@/components/common/PageMessage.vue'
import { Button } from '@/components/ui/button'
import type { IMyGroup } from '@/interfaces/groups'
import { GROUP_ROLE_LABELS, isMemberOf } from '@/utils/groupRole'

import GroupAvatar from './components/GroupAvatar.vue'
import GroupMeetings from './components/GroupMeetings.vue'

const props = defineProps<{ slug: string }>()

const group = shallowRef<IMyGroup | null>(null)
const error = ref<'missing' | 'failed' | null>(null)
const isReporting = ref(false)

const roleLabel = computed(() => {
  if (!group.value?.myRole) return ''
  return isMemberOf(group.value) ? GROUP_ROLE_LABELS[group.value.myRole] : 'Đang chờ duyệt'
})

const load = async () => {
  const { slug } = props
  group.value = null
  error.value = null
  try {
    const { data } = await getGroupBySlugApi(slug)
    if (slug === props.slug) group.value = data
  } catch (reason) {
    if (slug !== props.slug) return
    const isMissing = axios.isAxiosError(reason) && reason.response?.status === 404
    error.value = isMissing ? 'missing' : 'failed'
  }
}
watch(() => props.slug, load, { immediate: true })
</script>
