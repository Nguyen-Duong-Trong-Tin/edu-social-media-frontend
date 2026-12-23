import type { Component } from 'vue'

export interface IMenuAction {
  label: string
  icon?: Component
  isDangerous?: boolean
  isDisabled?: boolean
  isHidden?: boolean
  // With a line above it
  isSeparated?: boolean
  onSelect: () => void
}
