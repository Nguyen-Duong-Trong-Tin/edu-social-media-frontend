<template>
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        :align="align"
        :side="side"
        :side-offset="6"
        :collision-padding="8"
        class="z-50 min-w-52 rounded-xl border border-slate-100 bg-white p-1 font-hanken shadow-lg shadow-slate-200/50"
      >
        <slot name="header" />
        <template v-for="action in shownActions" :key="action.label">
          <DropdownMenuSeparator v-if="action.isSeparated" class="my-1 border-t border-slate-100" />
          <DropdownMenuItem
            class="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium outline-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-slate-100 data-[disabled]:opacity-50"
            :class="action.isDangerous ? 'text-red-600' : 'text-slate-700'"
            :disabled="action.isDisabled"
            @select="action.onSelect"
          >
            <component
              :is="action.icon"
              v-if="action.icon"
              :size="18"
              class="shrink-0"
              :class="{ 'text-slate-400': !action.isDangerous }"
              aria-hidden="true"
            />
            {{ action.label }}
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import { computed } from 'vue'

import type { IMenuAction } from '@/interfaces/ui'

// The default slot is the button that opens it
const props = withDefaults(
  defineProps<{
    actions: IMenuAction[]
    align?: 'start' | 'center' | 'end'
    side?: 'top' | 'right' | 'bottom' | 'left'
  }>(),
  { align: 'end', side: 'bottom' },
)

const shownActions = computed(() => props.actions.filter((action) => !action.isHidden))
</script>
