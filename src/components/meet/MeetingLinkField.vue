<template>
  <div class="flex gap-2">
    <Input
      readonly
      :model-value="buildJoinUrl(code)"
      aria-label="Đường liên kết cuộc họp"
      @focus="($event.target as HTMLInputElement).select()"
    />
    <Button
      type="button"
      variant="outline"
      size="icon"
      title="Sao chép đường liên kết"
      aria-label="Sao chép đường liên kết"
      @click="copyJoinUrl(code)"
    >
      <Copy />
    </Button>
  </div>
</template>

<script setup lang="ts">
import { Copy } from '@lucide/vue'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { buildJoinUrl, copyJoinUrl } from '@/utils/meetingCode'

defineProps<{ code: string }>()
</script>
