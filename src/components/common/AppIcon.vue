<template>
  <!-- The width is fixed: until the font is there, the name of the icon would be shown instead -->
  <span
    class="material-symbols-outlined shrink-0 select-none overflow-hidden text-center"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${size}px`,
      fontVariationSettings: filled ? `'FILL' 1` : undefined,
    }"
    aria-hidden="true"
    translate="no"
    >{{ name }}</span
  >
</template>

<script setup lang="ts">
// Names: https://fonts.google.com/icons
withDefaults(defineProps<{ name: string; size?: number; filled?: boolean }>(), { size: 20 })
</script>
