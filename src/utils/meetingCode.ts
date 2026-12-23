import { toast } from 'vue-sonner'

// Accepts a link containing /meet/<code>, or a code with or without dashes, in any case and with
// extra spaces. Returns "xxx-xxxx-xxx", or null
export const normalizeMeetingCode = (input: string): string | null => {
  const text = input.trim()
  const fromLink = /\/meet\/([^/?#\s]+)/i.exec(text)?.[1]
  const letters = (fromLink ?? text).replace(/[\s-]/g, '').toLowerCase()

  if (!/^[a-z]{10}$/.test(letters)) return null
  return `${letters.slice(0, 3)}-${letters.slice(3, 7)}-${letters.slice(7)}`
}

export const buildJoinUrl = (code: string) => `${window.location.origin}/meet/${code}`

const copyWithTextarea = (text: string) => {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  // Inside the open dialog if there is one, whose focus trap would take the focus back
  const parent = document.activeElement?.closest('[role="dialog"]') ?? document.body
  parent.appendChild(textarea)
  textarea.select()
  try {
    return document.execCommand('copy')
  } finally {
    textarea.remove()
  }
}

// Resolves to whether the text was copied
export const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // No clipboard on plain http, or the permission was refused
    return copyWithTextarea(text)
  }
}

export const copyJoinUrl = async (code: string) => {
  if (await copyToClipboard(buildJoinUrl(code))) toast.success('Đã sao chép đường liên kết')
  else toast.error('Không sao chép được, bạn hãy chép tay đường liên kết')
}
