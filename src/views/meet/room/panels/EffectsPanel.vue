<template>
  <EffectPicker :track="track" :is-applying="isApplying" class="px-5 pb-5" />
</template>

<script setup lang="ts">
import EffectPicker from '../../components/EffectPicker.vue'
import { useMyCamera } from '../composables/useMyCamera'

const { track, isApplying } = useMyCamera()
</script>
