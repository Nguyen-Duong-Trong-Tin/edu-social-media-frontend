<template>
  <div class="flex flex-col gap-3 px-5 pb-5 text-sm">
    <div class="grid grid-cols-2 gap-3">
      <FormField v-slot="{ field }" label="Số phòng">
        <SelectInput v-bind="field" v-model="roomCount" :options="ROOM_COUNTS" />
      </FormField>
      <FormField v-slot="{ field }" label="Thời lượng">
        <SelectInput v-bind="field" v-model="minutes" :options="DURATIONS" />
      </FormField>
    </div>
    <LoadingButton
      variant="outline"
      :loading="isShuffling"
      :disabled="!people.length"
      @click="shuffle"
    >
      <template #icon><Shuffle /></template>
      Xáo ngẫu nhiên
    </LoadingButton>

    <BreakoutDropZone label="Chưa xếp phòng" @drop="move($event, NO_ROOM)">
      <template #header>Chưa xếp phòng ({{ unassigned.length }})</template>
      <BreakoutPerson
        v-for="person in unassigned"
        :key="person.userId"
        :person="person"
        :targets="getTargets(NO_ROOM)"
      />
    </BreakoutDropZone>
    <BreakoutDropZone
      v-for="(room, index) in rooms"
      :key="index"
      :label="getDefaultName(index)"
      @drop="move($event, index)"
    >
      <template #header>
        <Input
          v-model="room.name"
          :aria-label="`Tên phòng ${index + 1}`"
          maxlength="100"
          class="-mx-1 h-8 border-transparent px-1 font-medium shadow-none dark:bg-transparent"
        />
      </template>
      <BreakoutPerson
        v-for="person in people.filter(({ userId }) => room.userIds.includes(userId))"
        :key="person.userId"
        :person="person"
        :targets="getTargets(index)"
      />
    </BreakoutDropZone>

    <LoadingButton
      :loading="isOpening"
      :disabled="unassigned.length === people.length"
      @click="openRooms"
    >
      Mở phòng
    </LoadingButton>
  </div>
</template>

<script setup lang="ts">
import { Shuffle } from '@lucide/vue'
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'

import { shuffleBreakoutsApi } from '@/apis/meetings'
import FormField from '@/components/common/FormField.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import SelectInput from '@/components/common/SelectInput.vue'
import { Input } from '@/components/ui/input'
import { hasHostRights } from '@/utils/meetingAccess'
import { tryMeetingAction } from '@/utils/meetingAction'
import { getMeetingErrorCode, getMeetingErrorMessage } from '@/utils/meetingError'

import { parseParticipantMeta } from '../../utils/roomMetadata'
import { useBreakouts } from '../composables/useBreakouts'
import { useMeetingUi } from '../composables/useMeetingUi'
import { useParticipants } from '../composables/useParticipants'
import BreakoutDropZone from './BreakoutDropZone.vue'
import BreakoutPerson from './BreakoutPerson.vue'

interface IDraft {
  name: string
  userIds: number[]
}

const MAX_ROOMS = 20
const NO_ROOM = -1

const ROOM_COUNTS = Array.from({ length: MAX_ROOMS }, (_, index) => ({
  value: index + 1,
  label: String(index + 1),
}))
const DURATIONS = [
  { value: 0, label: 'Không giới hạn' },
  ...[5, 10, 15, 30].map((value) => ({ value, label: `${value} phút` })),
]

const getDefaultName = (index: number) => `Phòng ${index + 1}`

const resize = (rooms: IDraft[], count: number): IDraft[] =>
  Array.from(
    { length: count },
    (_, index) => rooms[index] ?? { name: getDefaultName(index), userIds: [] },
  )

// Splits the people in the main room over new breakout rooms
const { code } = useMeetingUi()
const { open, load } = useBreakouts()
const participants = useParticipants()

const rooms = ref(resize([], 2))
const roomCount = computed({
  get: () => rooms.value.length,
  set: (count) => {
    rooms.value = resize(rooms.value, count)
  },
})
// 0 without a limit
const minutes = ref(0)
const isShuffling = ref(false)
const isOpening = ref(false)

// Hosts are not assigned: they may enter every room
const people = computed(() =>
  participants.value
    .map(({ metadata, name }) => parseParticipantMeta(metadata, name))
    .filter(({ userId, guest, role }) => userId && !guest && !hasHostRights(role)),
)
const unassigned = computed(() =>
  people.value.filter(({ userId }) => !rooms.value.some((room) => room.userIds.includes(userId))),
)

const move = (userId: number, target: number) => {
  rooms.value.forEach((room, index) => {
    const others = room.userIds.filter((id) => id !== userId)
    room.userIds = index === target ? [...others, userId] : others
  })
}

// Where people of a room can be moved to
const getTargets = (current: number) =>
  [
    ...rooms.value.map(({ name }, index) => ({
      index,
      label: name.trim() || getDefaultName(index),
    })),
    { index: NO_ROOM, label: 'Chưa xếp phòng' },
  ]
    .filter(({ index }) => index !== current)
    .map(({ index, label }) => ({ label, move: (userId: number) => move(userId, index) }))

const shuffle = async () => {
  isShuffling.value = true
  await tryMeetingAction(async () => {
    const { data } = await shuffleBreakoutsApi(code, rooms.value.length)
    rooms.value = data.map(({ name, members }, index) => ({
      name: rooms.value[index]?.name ?? name,
      userIds: members.map(({ userId }) => userId),
    }))
  }, 'Không xáo được')
  isShuffling.value = false
}

const openRooms = async () => {
  isOpening.value = true
  // Some may have left since they were assigned
  const present = new Set(people.value.map(({ userId }) => userId))
  const newRooms = rooms.value.map(({ name, userIds }, index) => ({
    name: name.trim() || getDefaultName(index),
    userIds: userIds.filter((userId) => present.has(userId)),
  }))
  try {
    await open(newRooms, minutes.value || null)
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Không mở được các phòng'))
    if (getMeetingErrorCode(error) === 'BREAKOUTS_ALREADY_OPEN') load()
  } finally {
    isOpening.value = false
  }
}
</script>
