<template>
  <MessageScreen :title="screen.title" :description="description">
    <Button
      v-if="screen.back"
      variant="outline"
      size="lg"
      class="px-5"
      @click="emit('back', !!screen.mustAsk)"
    >
      {{ screen.back }}
    </Button>
    <HomeButton />
  </MessageScreen>
</template>

<script setup lang="ts">
import { DisconnectReason } from 'livekit-client'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { Button } from '@/components/ui/button'
import { useRepeat } from '@/composables/useRepeat'

import HomeButton from './HomeButton.vue'
import MessageScreen from './MessageScreen.vue'

const HOME_AFTER_SECONDS = 60

interface IScreen {
  title: string
  description?: string
  // Button to go back in
  back?: string
  mustAsk?: boolean
}

const SCREENS: { [reason in DisconnectReason]?: IScreen } = {
  [DisconnectReason.CLIENT_INITIATED]: {
    title: 'Bạn đã rời khỏi cuộc họp',
    back: 'Tham gia lại',
  },
  [DisconnectReason.PARTICIPANT_REMOVED]: {
    title: 'Bạn đã bị người tổ chức xoá khỏi cuộc họp',
    back: 'Yêu cầu tham gia lại',
    mustAsk: true,
  },
  [DisconnectReason.ROOM_DELETED]: {
    title: 'Cuộc họp đã kết thúc',
  },
  [DisconnectReason.DUPLICATE_IDENTITY]: {
    title: 'Bạn đã tham gia cuộc họp này trên thiết bị khác',
    back: 'Chuyển về đây',
  },
}

const CONNECTION_LOST: IScreen = {
  title: 'Đã mất kết nối với cuộc họp',
  description: 'Hãy kiểm tra kết nối mạng rồi thử lại',
  back: 'Tham gia lại',
}

// The reason is missing when the connection failed
const props = defineProps<{ reason?: DisconnectReason }>()
const emit = defineEmits<{ back: [mustAsk: boolean] }>()

const router = useRouter()

const screen = computed(
  () => (props.reason !== undefined && SCREENS[props.reason]) || CONNECTION_LOST,
)

const isCounting = () => props.reason === DisconnectReason.CLIENT_INITIATED
const seconds = ref(HOME_AFTER_SECONDS)
useRepeat(isCounting, () => seconds.value--, 1000)
watch(seconds, (left) => {
  if (left <= 0) router.push('/meet')
})

const description = computed(() =>
  isCounting()
    ? `Quay lại màn hình chính sau ${Math.max(0, seconds.value)} giây`
    : screen.value.description,
)
</script>
