import { supabase } from './lib/supabase'
import type { User, Khatmah } from './lib/types'

/**
 * Migration script to move data from localStorage to Supabase
 * Run this once after setting up Supabase
 */

export async function migrateLocalStorageToSupabase() {
  console.log('🚀 Starting migration from localStorage to Supabase...')

  try {
    // Get data from localStorage
    const users: User[] = JSON.parse(localStorage.getItem('khatmah_users') || '[]')
    const khatmahs: Khatmah[] = JSON.parse(localStorage.getItem('khatmah_list') || '[]')

    console.log(`📊 Found ${users.length} users and ${khatmahs.length} khatmahs`)

    // Migrate users
    if (users.length > 0) {
      console.log('👥 Migrating users...')
      const { error: usersError } = await supabase.from('users').insert(
        users.map((u) => ({
          id: u.id,
          username: u.username,
          code: u.code,
          created_at: u.createdAt,
        }))
      )

      if (usersError) {
        console.error('❌ Error migrating users:', usersError.message)
        return false
      }
      console.log('✅ Users migrated successfully')
    }

    // Migrate khatmahs and sections
    if (khatmahs.length > 0) {
      console.log('📖 Migrating khatmahs and sections...')

      for (const khatmah of khatmahs) {
        // Insert khatmah
        const { error: khatmahError } = await supabase.from('khatmahs').insert([
          {
            id: khatmah.id,
            name: khatmah.name,
            code: khatmah.code,
            creator_id: khatmah.creatorId,
            creator_name: khatmah.creatorName,
            is_public: khatmah.isPublic,
            division_type: khatmah.divisionType,
            created_at: khatmah.createdAt,
            completed_at: khatmah.completedAt,
          },
        ])

        if (khatmahError) {
          console.error(`❌ Error migrating khatmah ${khatmah.id}:`, khatmahError.message)
          continue
        }

        // Insert sections
        if (khatmah.sections.length > 0) {
          const { error: sectionsError } = await supabase.from('sections').insert(
            khatmah.sections.map((s) => ({
              id: s.id,
              khatmah_id: khatmah.id,
              title: s.title,
              description: s.description,
              status: s.status,
              assigned_to: s.assignedTo,
              assigned_to_id: s.assignedToId,
              completed_at: s.completedAt,
            }))
          )

          if (sectionsError) {
            console.error(
              `❌ Error migrating sections for khatmah ${khatmah.id}:`,
              sectionsError.message
            )
            continue
          }
        }

        console.log(`✅ Migrated khatmah: ${khatmah.name}`)
      }

      console.log('✅ Khatmahs and sections migrated successfully')
    }

    console.log('🎉 Migration completed successfully!')
    return true
  } catch (error) {
    console.error('💥 Migration failed:', error)
    return false
  }
}

/**
 * Clear localStorage after successful migration
 * Only run this after confirming the data is in Supabase
 */
export function clearLocalStorage() {
  if (
    confirm(
      'Are you sure you want to delete all data from localStorage? This cannot be undone!'
    )
  ) {
    localStorage.removeItem('khatmah_user')
    localStorage.removeItem('khatmah_users')
    localStorage.removeItem('khatmah_list')
    console.log('✅ localStorage cleared')
  }
}
