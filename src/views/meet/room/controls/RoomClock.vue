<template>
  <time>{{ dayjs(now).format('HH:mm') }}</time>
</template>

<script setup lang="ts">
import { useNow } from '@vueuse/core'
import dayjs from 'dayjs'

const now = useNow({ interval: 1000 })
</script>
