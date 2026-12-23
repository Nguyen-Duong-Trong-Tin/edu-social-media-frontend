<template>
  <component
    :is="isMobile ? BottomSheet : SideColumn"
    v-if="panel"
    :title="PANELS[panel].title"
    @close="panel = null"
  >
    <component :is="PANELS[panel].content" />
  </component>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

import { useIsMobile } from '../composables/useIsMobile'
import { useMeetingUi } from '../composables/useMeetingUi'
import type { PanelName } from '../composables/useMeetingUi'
import ActivitiesPanel from './ActivitiesPanel.vue'
import BottomSheet from './BottomSheet.vue'
import BreakoutsPanel from './BreakoutsPanel.vue'
import CaptionsPanel from './CaptionsPanel.vue'
import ChatPanel from './ChatPanel.vue'
import DetailsPanel from './DetailsPanel.vue'
import EffectsPanel from './EffectsPanel.vue'
import HostPanel from './HostPanel.vue'
import NotesPanel from './NotesPanel.vue'
import PeoplePanel from './PeoplePanel.vue'
import PollsPanel from './PollsPanel.vue'
import QuestionsPanel from './QuestionsPanel.vue'
import RecordingPanel from './RecordingPanel.vue'
import SideColumn from './SideColumn.vue'

const PANELS: Record<PanelName, { title: string; content: Component }> = {
  details: { title: 'Chi tiết cuộc họp', content: DetailsPanel },
  people: { title: 'Mọi người', content: PeoplePanel },
  chat: { title: 'Tin nhắn trong cuộc gọi', content: ChatPanel },
  activities: { title: 'Hoạt động', content: ActivitiesPanel },
  host: { title: 'Điều khiển của người tổ chức', content: HostPanel },
  recording: { title: 'Ghi lại', content: RecordingPanel },
  effects: { title: 'Hiệu ứng', content: EffectsPanel },
  captions: { title: 'Phụ đề và bản chép lời', content: CaptionsPanel },
  notes: { title: 'Ghi chú cho tôi', content: NotesPanel },
  polls: { title: 'Bình chọn', content: PollsPanel },
  questions: { title: 'Hỏi đáp', content: QuestionsPanel },
  breakouts: { title: 'Phòng nhóm nhỏ', content: BreakoutsPanel },
}

// Next to the videos, or over them on small screens
const isMobile = useIsMobile()
const { panel } = useMeetingUi()
</script>
