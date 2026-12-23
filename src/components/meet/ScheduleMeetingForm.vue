<template>
  <form class="flex flex-col gap-4 p-1" novalidate @submit.prevent="save">
    <FormField v-slot="{ field }" label="Tiêu đề" :error="errors.title">
      <Input v-bind="field" v-model="form.title" placeholder="Thêm tiêu đề" />
    </FormField>

    <FormField v-slot="{ field }" label="Mô tả">
      <Textarea v-bind="field" v-model="form.description" rows="2" placeholder="Thêm mô tả" />
    </FormField>

    <FormField v-slot="{ field }" label="Nhóm">
      <!-- A meeting cannot move to another group -->
      <SelectInput
        v-bind="field"
        v-model="form.groupId"
        :options="groupOptions"
        :disabled="!!meeting"
        @update:model-value="form.hostMustJoinFirst = $event !== NO_GROUP"
      />
    </FormField>

    <div class="grid gap-4 sm:grid-cols-2">
      <FormField v-slot="{ field }" label="Bắt đầu" :error="errors.start">
        <Input
          v-bind="field"
          v-model="form.start"
          type="datetime-local"
          step="300"
          :min="dayjs().format('YYYY-MM-DDT00:00')"
          @update:model-value="keepEndAfterStart"
        />
      </FormField>
      <FormField v-slot="{ field }" label="Kết thúc" :error="errors.end">
        <Input
          v-bind="field"
          v-model="form.end"
          type="datetime-local"
          step="300"
          :min="form.start"
        />
      </FormField>
    </div>

    <fieldset>
      <legend class="mb-2 text-sm font-semibold text-slate-700">Quyền truy cập</legend>
      <div class="flex flex-col gap-2">
        <label
          v-for="{ value, label, description } in ACCESS_TYPES"
          :key="value"
          class="flex cursor-pointer items-start gap-2.5 text-sm"
        >
          <input
            v-model="form.accessType"
            type="radio"
            :name="`${id}-access`"
            :value="value"
            class="mt-0.5 h-4 w-4 shrink-0 accent-blue-600"
          />
          <span>
            <span class="font-semibold">{{ label }}</span>
            <span class="block text-xs text-slate-500">{{ description }}</span>
          </span>
        </label>
      </div>
    </fieldset>

    <label class="flex cursor-pointer items-center gap-2.5 text-sm">
      <input
        v-model="form.hostMustJoinFirst"
        type="checkbox"
        class="h-4 w-4 shrink-0 accent-blue-600"
      />
      Người tổ chức phải tham gia trước
    </label>

    <FormField v-if="oldInvitees" v-slot="{ field }" label="Mời người tham gia">
      <UserSelect :id="field.id" v-model="form.invitees" />
    </FormField>

    <div class="flex justify-end gap-2">
      <Button type="button" variant="outline" class="px-4" @click="emit('cancel')">Huỷ</Button>
      <LoadingButton type="submit" class="px-4" :loading="isSaving" :disabled="!oldInvitees">
        Lưu
      </LoadingButton>
    </div>
  </form>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { computed, reactive, ref, shallowRef, useId } from 'vue'
import { toast } from 'vue-sonner'

import { getMyGroupsApi } from '@/apis/groups'
import {
  createMeetingApi,
  getInviteesApi,
  inviteToMeetingApi,
  removeInviteeApi,
  updateMeetingApi,
} from '@/apis/meetings'
import FormField from '@/components/common/FormField.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import SelectInput from '@/components/common/SelectInput.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ICallee, IMeeting, MeetingAccessType } from '@/interfaces/meetings'
import { ACCESS_TYPES } from '@/utils/meetingAccess'
import { getMeetingErrorMessage } from '@/utils/meetingError'

import UserSelect from './UserSelect.vue'

const props = defineProps<{ defaultGroupId?: number; meeting?: IMeeting | null }>()
const emit = defineEmits<{ cancel: []; done: [meeting: IMeeting] }>()

const API_DATE_FORMAT = 'YYYY-MM-DDTHH:mm:ss'
// What <input type="datetime-local"> holds
const FIELD_DATE_FORMAT = 'YYYY-MM-DDTHH:mm'
const DEFAULT_MINUTES = 60
const MAX_TITLE_LENGTH = 255
// Value of the group field for a personal meeting
const NO_GROUP = 0

const id = useId()

const getInitialValues = () => {
  const { meeting, defaultGroupId } = props
  const start = meeting?.scheduledStartAt
    ? dayjs(meeting.scheduledStartAt)
    : dayjs().startOf('hour').add(1, 'hour')
  const end = meeting?.scheduledEndAt
    ? dayjs(meeting.scheduledEndAt)
    : start.add(DEFAULT_MINUTES, 'minute')

  return {
    title: meeting?.title ?? '',
    description: meeting?.description ?? '',
    groupId: (meeting ? meeting.groupId : defaultGroupId) ?? NO_GROUP,
    start: start.format(FIELD_DATE_FORMAT),
    end: end.format(FIELD_DATE_FORMAT),
    accessType: meeting?.accessType ?? ('TRUSTED' as MeetingAccessType),
    hostMustJoinFirst: meeting?.hostMustJoinFirst ?? !!defaultGroupId,
    invitees: [] as ICallee[],
  }
}

const form = reactive(getInitialValues())
const initialStart = form.start
const isSubmitted = ref(false)
const isSaving = ref(false)

const groupOptions = ref([
  { value: NO_GROUP, label: 'Không thuộc nhóm' },
  ...(props.meeting?.groupId
    ? [{ value: props.meeting.groupId, label: props.meeting.groupName ?? '' }]
    : []),
])
// Invitees when the form was opened. Null until known, and then they can be edited
const oldInvitees = shallowRef<ICallee[] | null>(props.meeting ? null : [])

const loadGroups = async () => {
  try {
    const { data: groups } = await getMyGroupsApi()
    const managed = groups.filter(({ myRole }) => myRole === 'OWNER' || myRole === 'TEACHER')
    groupOptions.value.push(...managed.map(({ id: value, name: label }) => ({ value, label })))
  } catch {
    toast.error('Không tải được danh sách nhóm')
  }
}

const loadInvitees = async (code: string) => {
  try {
    const { data } = await getInviteesApi(code)
    form.invitees = data.map(({ userId, fullName, avatar }) => ({ id: userId, fullName, avatar }))
    oldInvitees.value = form.invitees
  } catch {
    toast.error('Không tải được danh sách người được mời')
  }
}

if (props.meeting) loadInvitees(props.meeting.code)
else loadGroups()

// A start moved past the end pushes the end too
const keepEndAfterStart = () => {
  const start = dayjs(form.start)
  if (start.isValid() && !start.isBefore(dayjs(form.end))) {
    form.end = start.add(DEFAULT_MINUTES, 'minute').format(FIELD_DATE_FORMAT)
  }
}

const errors = computed(() => {
  const found: { title?: string; start?: string; end?: string } = {}
  if (!isSubmitted.value) return found

  const title = form.title.trim()
  if (props.meeting && !title) found.title = 'Hãy nhập tiêu đề'
  if (title.length > MAX_TITLE_LENGTH) found.title = 'Tiêu đề dài tối đa 255 ký tự'

  if (!form.start) found.start = 'Hãy chọn giờ bắt đầu'
  else if (
    form.start !== initialStart &&
    dayjs(form.start).isBefore(dayjs().subtract(1, 'minute'))
  ) {
    found.start = 'Giờ bắt đầu đã qua'
  }

  if (!form.end) found.end = 'Hãy chọn giờ kết thúc'
  else if (form.start && !dayjs(form.end).isAfter(dayjs(form.start))) {
    found.end = 'Giờ kết thúc phải sau giờ bắt đầu'
  }
  return found
})

const saveInvitees = async (code: string) => {
  const old = oldInvitees.value ?? []
  const added = form.invitees.filter((user) => !old.some(({ id }) => id === user.id))
  const removed = old.filter((user) => !form.invitees.some(({ id }) => id === user.id))
  await Promise.all(removed.map((user) => removeInviteeApi(code, user.id)))
  if (added.length) await inviteToMeetingApi(code, { userIds: added.map((user) => user.id) })
}

const save = async () => {
  isSubmitted.value = true
  if (isSaving.value || Object.keys(errors.value).length) return

  const { meeting } = props
  const description = form.description.trim()
  const dto = {
    title: form.title.trim() || undefined,
    scheduledStartAt: dayjs(form.start).format(API_DATE_FORMAT),
    scheduledEndAt: dayjs(form.end).format(API_DATE_FORMAT),
    accessType: form.accessType,
    hostMustJoinFirst: form.hostMustJoinFirst,
  }

  isSaving.value = true
  try {
    if (!meeting) {
      const { data } = await createMeetingApi({
        ...dto,
        description: description || undefined,
        groupId: form.groupId || undefined,
        inviteeIds: form.invitees.map((user) => user.id),
      })
      emit('done', data)
      return
    }

    // "" clears the description, a missing one would leave it unchanged
    const { data } = await updateMeetingApi(meeting.code, { ...dto, description })
    try {
      await saveInvitees(meeting.code)
    } catch {
      toast.error('Đã lưu cuộc họp nhưng chưa cập nhật được người được mời')
    }
    emit('done', data)
  } catch (error) {
    toast.error(getMeetingErrorMessage(error, 'Không lưu được cuộc họp'))
  } finally {
    isSaving.value = false
  }
}
</script>
