<template>
  <BaseDialog :open="dialog === 'settings'" title="Cài đặt" @update:open="dialog = null">
    <SettingsForm />
  </BaseDialog>
</template>

<script setup lang="ts">
import BaseDialog from '@/components/common/BaseDialog.vue'

import { useMeetingUi } from '../composables/useMeetingUi'
import SettingsForm from './SettingsForm.vue'

const { dialog } = useMeetingUi()
</script>
