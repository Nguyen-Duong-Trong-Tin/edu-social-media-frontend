<template>
  <section
    :aria-label="label"
    class="rounded-xl bg-muted p-3 outline-primary"
    :class="{ 'outline outline-2': isOver }"
    @dragover.prevent="isOver = true"
    @dragleave="isOver = false"
    @drop.prevent="onDrop"
  >
    <slot name="header" />
    <div class="mt-2 flex min-h-8 flex-wrap gap-1.5">
      <slot><span class="text-xs text-muted-foreground">Kéo người vào đây</span></slot>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// Takes the people dropped on it, see BreakoutPerson
defineProps<{ label: string }>()
const emit = defineEmits<{ drop: [userId: number] }>()

const isOver = ref(false)

const onDrop = (event: DragEvent) => {
  isOver.value = false
  const userId = Number(event.dataTransfer?.getData('text/plain'))
  if (userId) emit('drop', userId)
}
</script>
