/**
 * Utility functions for Khatmah
 * These are simple, synchronous helper functions
 */

import type { Khatmah } from './types'

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export function getKhatmahProgress(khatmah: Khatmah): number {
  if (khatmah.sections.length === 0) return 0
  const completed = khatmah.sections.filter((s) => s.status === 'completed').length
  return Math.round((completed / khatmah.sections.length) * 100)
}

export function generateKhatmahCode(): string {
  return generateCode()
}
