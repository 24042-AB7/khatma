import type { User, Khatmah, SectionStatus } from './types'

const KEYS = {
  user: 'khatmah_user',
  users: 'khatmah_users',
  khatmahs: 'khatmah_list',
} as const

// --- Helpers ---

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

function generateId(): string {
  return crypto.randomUUID()
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// --- User ---

export function getCurrentUser(): User | null {
  return getItem<User | null>(KEYS.user, null)
}

export function getAllUsers(): User[] {
  return getItem<User[]>(KEYS.users, [])
}

export function isUsernameTaken(username: string): boolean {
  const users = getAllUsers()
  return users.some((u) => u.username === username)
}

export function isCodeTaken(code: string): boolean {
  const users = getAllUsers()
  return users.some((u) => u.code === code)
}

export function registerUser(username: string, code: string): User {
  const user: User = {
    id: generateId(),
    username,
    code,
    createdAt: new Date().toISOString(),
  }
  const users = getAllUsers()
  users.push(user)
  setItem(KEYS.users, users)
  setItem(KEYS.user, user)
  return user
}

export function loginUser(username: string, code: string): User | null {
  const users = getAllUsers()
  const found = users.find((u) => u.username === username && u.code === code)
  if (found) {
    setItem(KEYS.user, found)
  }
  return found || null
}

export function logoutUser(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(KEYS.user)
}

// --- Khatmahs ---

export function getAllKhatmahs(): Khatmah[] {
  return getItem<Khatmah[]>(KEYS.khatmahs, [])
}

export function getKhatmahById(id: string): Khatmah | undefined {
  return getAllKhatmahs().find((k) => k.id === id)
}

export function getKhatmahByCode(code: string): Khatmah | undefined {
  return getAllKhatmahs().find((k) => k.code === code.toUpperCase())
}

export function createKhatmah(
  khatmah: Omit<Khatmah, 'id' | 'createdAt'>
): Khatmah {
  const all = getAllKhatmahs()
  const newKhatmah: Khatmah = {
    ...khatmah,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  all.push(newKhatmah)
  setItem(KEYS.khatmahs, all)
  return newKhatmah
}

function saveKhatmahs(khatmahs: Khatmah[]): void {
  setItem(KEYS.khatmahs, khatmahs)
}

export function deleteKhatmah(khatmahId: string, userId: string): boolean {
  const all = getAllKhatmahs()
  const khatmah = all.find((k) => k.id === khatmahId)
  if (!khatmah || khatmah.creatorId !== userId) return false
  const filtered = all.filter((k) => k.id !== khatmahId)
  saveKhatmahs(filtered)
  return true
}

export function selectSection(
  khatmahId: string,
  sectionId: number,
  userId: string,
  username: string
): void {
  const all = getAllKhatmahs()
  const khatmah = all.find((k) => k.id === khatmahId)
  if (!khatmah) return
  const section = khatmah.sections.find((s) => s.id === sectionId)
  if (!section || section.status !== 'available') return
  section.status = 'selected'
  section.assignedTo = username
  section.assignedToId = userId
  saveKhatmahs(all)
}

export function completeSection(
  khatmahId: string,
  sectionId: number,
  userId: string
): void {
  const all = getAllKhatmahs()
  const khatmah = all.find((k) => k.id === khatmahId)
  if (!khatmah) return
  const section = khatmah.sections.find((s) => s.id === sectionId)
  if (!section || section.status !== 'selected' || section.assignedToId !== userId) return
  section.status = 'completed'
  section.completedAt = new Date().toISOString()
  // Check if all sections are completed
  if (khatmah.sections.every((s) => s.status === 'completed')) {
    khatmah.completedAt = new Date().toISOString()
  }
  saveKhatmahs(all)
}

export function unselectSection(
  khatmahId: string,
  sectionId: number,
  userId: string
): void {
  const all = getAllKhatmahs()
  const khatmah = all.find((k) => k.id === khatmahId)
  if (!khatmah) return
  const section = khatmah.sections.find((s) => s.id === sectionId)
  if (!section || section.status !== 'selected' || section.assignedToId !== userId) return
  section.status = 'available'
  section.assignedTo = undefined
  section.assignedToId = undefined
  saveKhatmahs(all)
}

export function getUserKhatmahs(userId: string): Khatmah[] {
  return getAllKhatmahs().filter(
    (k) =>
      k.creatorId === userId ||
      k.sections.some(
        (s) => s.assignedToId === userId && (s.status === 'selected' || s.status === 'completed')
      )
  )
}

export function getActiveKhatmahs(userId: string): Khatmah[] {
  return getUserKhatmahs(userId).filter((k) => !k.completedAt)
}

export function getCompletedKhatmahs(userId: string): Khatmah[] {
  return getUserKhatmahs(userId).filter((k) => !!k.completedAt)
}

export function getPublicKhatmahs(): Khatmah[] {
  return getAllKhatmahs().filter((k) => k.isPublic && !k.completedAt)
}

export function getKhatmahProgress(khatmah: Khatmah): number {
  if (khatmah.sections.length === 0) return 0
  const completed = khatmah.sections.filter((s) => s.status === 'completed').length
  return Math.round((completed / khatmah.sections.length) * 100)
}

export function generateKhatmahCode(): string {
  return generateCode()
}
