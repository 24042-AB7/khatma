-- Migration: Add email column to users table
-- This migration adds support for email-based password recovery

-- Add email column if it doesn't exist
ALTER TABLE IF EXISTS users
ADD COLUMN IF NOT EXISTS email TEXT UNIQUE;

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
