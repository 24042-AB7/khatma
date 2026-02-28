/**
 * Server Actions for Supabase integration
 * These are Next.js server actions for database operations
 */

'use server'

import {
  getCurrentUser,
  getAllUsers,
  isUsernameTaken,
  isCodeTaken,
  registerUser,
  loginUser,
  logoutUser,
  getKhatmahById,
  getKhatmahByCode,
  createKhatmah,
  deleteKhatmah,
  selectSection,
  completeSection,
  unselectSection,
  getUserKhatmahs,
  getActiveKhatmahs,
  getCompletedKhatmahs,
  getPublicKhatmahs,
} from './storage-supabase'
import { getKhatmahProgress, generateKhatmahCode } from './utility-functions'

export {
  getCurrentUser,
  getAllUsers,
  isUsernameTaken,
  isCodeTaken,
  registerUser,
  loginUser,
  logoutUser,
  getKhatmahById,
  getKhatmahByCode,
  createKhatmah,
  deleteKhatmah,
  selectSection,
  completeSection,
  unselectSection,
  getUserKhatmahs,
  getActiveKhatmahs,
  getCompletedKhatmahs,
  getPublicKhatmahs,
  getKhatmahProgress,
  generateKhatmahCode,
}
