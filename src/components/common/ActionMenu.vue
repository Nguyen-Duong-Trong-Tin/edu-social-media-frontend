<template>
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget">
      <DropdownMenuContent
        :align="align"
        :side="side"
        :side-offset="6"
        :collision-padding="8"
        class="z-50 max-h-[var(--reka-dropdown-menu-content-available-height)] min-w-52 overflow-y-auto rounded-xl border border-slate-100 bg-white p-1 font-hanken shadow-lg shadow-slate-200/50 dark:border-transparent dark:bg-popover dark:shadow-black/40"
      >
        <slot name="header" />
        <template v-for="(action, index) in shownActions" :key="index">
          <DropdownMenuSeparator
            v-if="action.isSeparated"
            class="my-1 border-t border-slate-100 dark:border-border"
          />
          <DropdownMenuItem
            class="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium outline-none data-[disabled]:cursor-not-allowed data-[highlighted]:bg-slate-100 data-[disabled]:opacity-50 dark:data-[highlighted]:bg-muted"
            :class="
              action.isDangerous
                ? 'text-red-600 dark:text-destructive'
                : 'text-slate-700 dark:text-popover-foreground'
            "
            :disabled="action.isDisabled"
            :title="action.hint"
            v-bind="action.isSelected !== undefined && getChoiceAttributes(action.isSelected)"
            @select="action.onSelect"
          >
            <component
              :is="action.icon"
              v-if="action.icon"
              :size="18"
              class="shrink-0"
              :class="{ 'text-slate-400 dark:text-muted-foreground': !action.isDangerous }"
              aria-hidden="true"
            />
            <span class="flex-1 [overflow-wrap:anywhere]">{{ action.label }}</span>
            <Check
              v-if="action.isSelected"
              :size="16"
              class="shrink-0 text-primary"
              aria-hidden="true"
            />
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import { Check } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'
import { computed } from 'vue'

import { usePortalTarget } from '@/composables/usePortalTarget'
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

const portalTarget = usePortalTarget()
const shownActions = computed(() => props.actions.filter((action) => !action.isHidden))

const getChoiceAttributes = (isSelected: boolean) => ({
  role: 'menuitemradio',
  'aria-checked': isSelected,
})
</script>
