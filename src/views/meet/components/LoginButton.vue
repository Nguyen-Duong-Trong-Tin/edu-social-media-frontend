<template>
  <Button as-child size="lg" class="px-5">
    <router-link :to="getLoginUrl()">Đăng nhập</router-link>
  </Button>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { getLoginUrl } from '@/utils/session'
</script>
