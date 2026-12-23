<template>
  <BaseDialog
    :open="open"
    title="Đổi mật khẩu"
    description="Bạn sẽ bị đăng xuất khỏi mọi thiết bị và cần đăng nhập lại."
    :width="460"
    :busy="isSaving"
    keep-on-outside-click
    @update:open="emit('update:open', $event)"
  >
    <form class="flex flex-col gap-4 pt-1" novalidate @submit.prevent="save">
      <FormField v-slot="{ field }" label="Mật khẩu hiện tại" :error="errors.currentPassword">
        <Input
          v-bind="field"
          v-model="form.currentPassword"
          type="password"
          autocomplete="current-password"
        />
      </FormField>
      <FormField v-slot="{ field }" label="Mật khẩu mới" :error="errors.newPassword">
        <Input
          v-bind="field"
          v-model="form.newPassword"
          type="password"
          autocomplete="new-password"
        />
      </FormField>
      <FormField v-slot="{ field }" label="Nhập lại mật khẩu mới" :error="errors.confirmPassword">
        <Input
          v-bind="field"
          v-model="form.confirmPassword"
          type="password"
          autocomplete="new-password"
        />
      </FormField>
      <div class="mt-2 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          class="px-4"
          :disabled="isSaving"
          @click="emit('update:open', false)"
        >
          Huỷ
        </Button>
        <LoadingButton type="submit" class="px-4" :loading="isSaving">Đổi mật khẩu</LoadingButton>
      </div>
    </form>
  </BaseDialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

import { changePasswordApi } from '@/apis/users'
import BaseDialog from '@/components/common/BaseDialog.vue'
import FormField from '@/components/common/FormField.vue'
import LoadingButton from '@/components/common/LoadingButton.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/composables/useAuth'
import { getErrorMessage } from '@/utils/apiError'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const MIN_LENGTH = 8

const ERRORS: Record<string, string> = {
  WRONG_CURRENT_PASSWORD: 'Mật khẩu hiện tại không đúng',
  WEAK_PASSWORD: `Mật khẩu mới cần ít nhất ${MIN_LENGTH} ký tự`,
  'New password is too long': 'Mật khẩu mới quá dài',
}

const router = useRouter()
const { logout } = useAuth()
const isSaving = ref(false)
const form = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })
const errors = ref<Partial<typeof form>>({})

const reset = () => {
  Object.assign(form, { currentPassword: '', newPassword: '', confirmPassword: '' })
  errors.value = {}
}

// Nothing that was typed stays in memory
watch(() => props.open, reset)

const validate = () => {
  const { currentPassword, newPassword, confirmPassword } = form
  const found: Partial<typeof form> = {}
  if (!currentPassword) found.currentPassword = 'Hãy nhập mật khẩu hiện tại'

  if (!newPassword) found.newPassword = 'Hãy nhập mật khẩu mới'
  else if (newPassword.length < MIN_LENGTH) found.newPassword = ERRORS.WEAK_PASSWORD

  if (!confirmPassword) found.confirmPassword = 'Hãy nhập lại mật khẩu mới'
  else if (confirmPassword !== newPassword) {
    found.confirmPassword = 'Hai mật khẩu không giống nhau'
  }
  errors.value = found
  return !Object.keys(found).length
}

const getMessage = (error: unknown) => {
  const code = getErrorMessage(error, '')
  if (code.startsWith('Too many')) {
    return 'Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau ít phút'
  }
  return ERRORS[code] ?? 'Không đổi được mật khẩu, hãy thử lại'
}

const save = async () => {
  if (isSaving.value || !validate()) return

  isSaving.value = true
  try {
    const { currentPassword, newPassword } = form
    await changePasswordApi({ currentPassword, newPassword })
    emit('update:open', false)
    // The old session no longer works, here either
    await logout()
    toast.success('Đã đổi mật khẩu. Hãy đăng nhập lại.')
    router.push('/login')
  } catch (error) {
    toast.error(getMessage(error))
  } finally {
    isSaving.value = false
  }
}
</script>
