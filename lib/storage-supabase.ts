
import type { User, Khatmah, Section } from './types'
import { supabase } from './supabase'

const KEYS = {
  user: 'khatmah_user',
}

// --- Storage helpers (same as original) ---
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

// ============================================
// Helper Functions
// ============================================

function generateId(): string {
  // Fallback for browsers that don't support crypto.randomUUID
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  
  // Polyfill UUID v4 implementation
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// ============================================
// User Functions
// ============================================

export async function getCurrentUser(): Promise<User | null> {
  // read from localStorage session
  const user = getItem<User | null>(KEYS.user, null)
  console.log('[storage-supabase] getCurrentUser ->', user)
  return user
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')

    if (error || !data) return []

    return data.map((user) => ({
      id: user.id,
      username: user.username,
      code: user.code,
      email: user.email,
      createdAt: user.created_at,
    }))
  } catch (error) {
    console.error('Error getting all users:', error)
    return []
  }
}

export async function isUsernameTaken(username: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single()

    return !error && !!data
  } catch (error) {
    return false
  }
}

export async function isCodeTaken(code: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id')
      .eq('code', code)
      .single()

    return !error && !!data
  } catch (error) {
    return false
  }
}

export async function registerUser(username: string, code: string, email?: string): Promise<User | null> {
  try {
    const id = generateId()
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          id,
          username,
          code,
          email: email || null,
        },
      ])
      .select()
      .single()

    if (error || !data) {
      console.error('Error inserting user:', error)
      return null
    }

    const user: User = {
      id: data.id,
      username: data.username,
      code: data.code,
      email: data.email,
      createdAt: data.created_at,
    }
    setItem(KEYS.user, user)
    console.log('[storage-supabase] registered user', user)
    return user
  } catch (error) {
    console.error('Error registering user:', error)
    return null
  }
}

export async function loginUser(username: string, code: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('code', code)
      .single()

    if (error || !data) return null

    const user: User = {
      id: data.id,
      username: data.username,
      code: data.code,
      email: data.email,
      createdAt: data.created_at,
    }
    setItem(KEYS.user, user)
    console.log('[storage-supabase] logged in user', user)
    return user
  } catch (error) {
    console.error('Error logging in user:', error)
    return null
  }
}

export async function logoutUser(): Promise<void> {
  if (typeof window === 'undefined') return
  localStorage.removeItem(KEYS.user)
}
// ============================================
// Khatmah Functions
// ============================================

async function sectionsRowsToKhatmahSections(rows: any[]): Promise<Section[]> {
  return rows
    .sort((a, b) => a.id - b.id)
    .map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as any,
      assignedTo: row.assigned_to,
      assignedToId: row.assigned_to_id,
      completedAt: row.completed_at,
    }))
}

async function getAllKhatmahsRaw(): Promise<Khatmah[]> {
  try {
    const { data: khatmahs, error: khmError } = await supabase
      .from('khatmahs')
      .select('*')

    if (khmError || !khatmahs) return []

    const khatmahsWithSections: Khatmah[] = []

    for (const khatmah of khatmahs) {
      const { data: sections, error: secError } = await supabase
        .from('sections')
        .select('*')
        .eq('khatmah_id', khatmah.id)

      if (secError) continue

      khatmahsWithSections.push({
        id: khatmah.id,
        name: khatmah.name,
        code: khatmah.code,
        creatorId: khatmah.creator_id,
        creatorName: khatmah.creator_name,
        isPublic: khatmah.is_public,
        divisionType: khatmah.division_type as any,
        sections: await sectionsRowsToKhatmahSections(sections || []),
        createdAt: khatmah.created_at,
        completedAt: khatmah.completed_at,
      })
    }

    return khatmahsWithSections
  } catch (error) {
    console.error('Error getting all khatmahs:', error)
    return []
  }
}

export async function getKhatmahById(id: string): Promise<Khatmah | undefined> {
  try {
    const { data: khatmah, error: khmError } = await supabase
      .from('khatmahs')
      .select('*')
      .eq('id', id)
      .single()

    if (khmError || !khatmah) return undefined

    const { data: sections, error: secError } = await supabase
      .from('sections')
      .select('*')
      .eq('khatmah_id', id)

    if (secError) return undefined

    return {
      id: khatmah.id,
      name: khatmah.name,
      code: khatmah.code,
      creatorId: khatmah.creator_id,
      creatorName: khatmah.creator_name,
      isPublic: khatmah.is_public,
      divisionType: khatmah.division_type as any,
      sections: await sectionsRowsToKhatmahSections(sections || []),
      createdAt: khatmah.created_at,
      completedAt: khatmah.completed_at,
    }
  } catch (error) {
    console.error('Error getting khatmah by id:', error)
    return undefined
  }
}

export async function getKhatmahByCode(code: string): Promise<Khatmah | undefined> {
  try {
    const { data: khatmah, error: khmError } = await supabase
      .from('khatmahs')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (khmError || !khatmah) return undefined

    const { data: sections, error: secError } = await supabase
      .from('sections')
      .select('*')
      .eq('khatmah_id', khatmah.id)

    if (secError) return undefined

    return {
      id: khatmah.id,
      name: khatmah.name,
      code: khatmah.code,
      creatorId: khatmah.creator_id,
      creatorName: khatmah.creator_name,
      isPublic: khatmah.is_public,
      divisionType: khatmah.division_type as any,
      sections: await sectionsRowsToKhatmahSections(sections || []),
      createdAt: khatmah.created_at,
      completedAt: khatmah.completed_at,
    }
  } catch (error) {
    console.error('Error getting khatmah by code:', error)
    return undefined
  }
}

export async function createKhatmah(
  khatmah: Omit<Khatmah, 'id' | 'createdAt'>
): Promise<Khatmah | null> {
  try {
    const khatmahId = generateId()

    // Insert khatmah
    const { error: khmError } = await supabase.from('khatmahs').insert([
      {
        id: khatmahId,
        name: khatmah.name,
        code: khatmah.code,
        creator_id: khatmah.creatorId,
        creator_name: khatmah.creatorName,
        is_public: khatmah.isPublic,
        division_type: khatmah.divisionType,
      },
    ])

    if (khmError) return null

    // Insert sections
    const sectionsToInsert = khatmah.sections.map((section) => ({
      id: section.id,
      khatmah_id: khatmahId,
      title: section.title,
      description: section.description,
      status: section.status,
      assigned_to: section.assignedTo,
      assigned_to_id: section.assignedToId,
      completed_at: section.completedAt,
    }))

    const { error: secError } = await supabase.from('sections').insert(sectionsToInsert)

    if (secError) {
      // Rollback khatmah creation
      await supabase.from('khatmahs').delete().eq('id', khatmahId)
      return null
    }

    return {
      id: khatmahId,
      ...khatmah,
      createdAt: new Date().toISOString(),
    }
  } catch (error) {
    console.error('Error creating khatmah:', error)
    return null
  }
}

export async function deleteKhatmah(khatmahId: string, userId: string): Promise<boolean> {
  try {
    const khatmah = await getKhatmahById(khatmahId)
    if (!khatmah || khatmah.creatorId !== userId) return false

    const { error } = await supabase
      .from('khatmahs')
      .delete()
      .eq('id', khatmahId)

    return !error
  } catch (error) {
    console.error('Error deleting khatmah:', error)
    return false
  }
}

// ============================================
// Section Functions
// ============================================

export async function selectSection(
  khatmahId: string,
  sectionId: number,
  userId: string,
  username: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('sections')
      .update({
        status: 'selected',
        assigned_to: username,
        assigned_to_id: userId,
      })
      .eq('khatmah_id', khatmahId)
      .eq('id', sectionId)

    if (error) console.error('Error selecting section:', error)
  } catch (error) {
    console.error('Error in selectSection:', error)
  }
}

export async function completeSection(
  khatmahId: string,
  sectionId: number,
  userId: string
): Promise<void> {
  try {
    const completedAt = new Date().toISOString()

    const { error } = await supabase
      .from('sections')
      .update({
        status: 'completed',
        completed_at: completedAt,
      })
      .eq('khatmah_id', khatmahId)
      .eq('id', sectionId)

    if (error) {
      console.error('Error completing section:', error)
      return
    }

    // Check if all sections are completed
    const khatmah = await getKhatmahById(khatmahId)
    if (khatmah && khatmah.sections.every((s) => s.status === 'completed')) {
      await supabase
        .from('khatmahs')
        .update({ completed_at: completedAt })
        .eq('id', khatmahId)
    }
  } catch (error) {
    console.error('Error in completeSection:', error)
  }
}

export async function unselectSection(
  khatmahId: string,
  sectionId: number,
  userId: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('sections')
      .update({
        status: 'available',
        assigned_to: null,
        assigned_to_id: null,
      })
      .eq('khatmah_id', khatmahId)
      .eq('id', sectionId)

    if (error) console.error('Error unselecting section:', error)
  } catch (error) {
    console.error('Error in unselectSection:', error)
  }
}

// ============================================
// Khatmah Filtering Functions
// ============================================

export async function getUserKhatmahs(userId: string): Promise<Khatmah[]> {
  try {
    const allKhatmahs = await getAllKhatmahsRaw()
    return allKhatmahs
      .filter(
        (k) =>
          k.creatorId === userId ||
          k.sections.some(
            (s) => s.assignedToId === userId && (s.status === 'selected' || s.status === 'completed')
          )
      )
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch (error) {
    console.error('Error getting user khatmahs:', error)
    return []
  }
}

export async function getActiveKhatmahs(userId: string): Promise<Khatmah[]> {
  try {
    const userKhatmahs = await getUserKhatmahs(userId)
    return userKhatmahs.filter((k) => !k.completedAt)
  } catch (error) {
    console.error('Error getting active khatmahs:', error)
    return []
  }
}

export async function getCompletedKhatmahs(userId: string): Promise<Khatmah[]> {
  try {
    const userKhatmahs = await getUserKhatmahs(userId)
    return userKhatmahs.filter((k) => !!k.completedAt)
  } catch (error) {
    console.error('Error getting completed khatmahs:', error)
    return []
  }
}

export async function getPublicKhatmahs(): Promise<Khatmah[]> {
  try {
    const allKhatmahs = await getAllKhatmahsRaw()
    return allKhatmahs
      .filter((k) => k.isPublic && !k.completedAt)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  } catch (error) {
    console.error('Error getting public khatmahs:', error)
    return []
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !data) {
      console.error('Error getting user by email:', error)
      return null
    }

    return {
      id: data.id,
      username: data.username,
      code: data.code,
      email: data.email,
      createdAt: data.created_at,
    }
  } catch (error) {
    console.error('Error getting user by email:', error)
    return null
  }
}

export async function resetUserCode(userId: string, newCode: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('users')
      .update({ code: newCode })
      .eq('id', userId)

    if (error) {
      console.error('Error resetting user code:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('Error resetting user code:', error)
    return false
  }
}
