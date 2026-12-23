import type { Component } from 'vue'

export interface IMenuAction {
  label: string
  icon?: Component
  isDangerous?: boolean
  isDisabled?: boolean
  isHidden?: boolean
  // With a line above it
  isSeparated?: boolean
  // For a menu that chooses one of its items
  isSelected?: boolean
  // Shown when the mouse is on it
  hint?: string
  onSelect: () => void
}
