-- Migration: Initial schema creation
-- This file contains SQL commands to set up the database structure for the Khatmah application
-- Run this in Supabase SQL Editor to initialize the tables and policies

-- ============================================
-- 1. Create Tables
-- ============================================

DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS khatmahs CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL,
    email TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE khatmahs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    creator_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    creator_name TEXT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    division_type VARCHAR(10) NOT NULL CHECK (division_type IN ('30-juz', '60-hizb', 'custom')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sections (
    id INTEGER NOT NULL,
    khatmah_id TEXT NOT NULL REFERENCES khatmahs(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status VARCHAR(10) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'selected', 'completed')),
    assigned_to TEXT,
    assigned_to_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (id, khatmah_id)
);

-- ============================================
-- 2. Create Indexes
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_khatmahs_creator_id ON khatmahs(creator_id);
CREATE INDEX idx_khatmahs_code ON khatmahs(code);
CREATE INDEX idx_khatmahs_is_public ON khatmahs(is_public);
CREATE INDEX idx_sections_khatmah_id ON sections(khatmah_id);
CREATE INDEX idx_sections_assigned_to_id ON sections(assigned_to_id);
CREATE INDEX idx_sections_status ON sections(status);

-- ============================================
-- 3. Enable Row Level Security
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE khatmahs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 4. Create Row Level Security Policies
-- ============================================

-- Users Policies
CREATE POLICY "users_select_own" ON users FOR SELECT
    USING (auth.uid()::text = id);

CREATE POLICY "users_insert_own" ON users FOR INSERT
    WITH CHECK (auth.uid()::text = id);

CREATE POLICY "users_update_own" ON users FOR UPDATE
    USING (auth.uid()::text = id)
    WITH CHECK (auth.uid()::text = id);

-- Khatmahs Policies
CREATE POLICY "khatmahs_select_own_or_public" ON khatmahs FOR SELECT
    USING (
        auth.uid()::text = creator_id OR
        is_public = true
    );

CREATE POLICY "khatmahs_insert_own" ON khatmahs FOR INSERT
    WITH CHECK (auth.uid()::text = creator_id);

CREATE POLICY "khatmahs_update_own" ON khatmahs FOR UPDATE
    USING (auth.uid()::text = creator_id)
    WITH CHECK (auth.uid()::text = creator_id);

CREATE POLICY "khatmahs_delete_own" ON khatmahs FOR DELETE
    USING (auth.uid()::text = creator_id);

-- Sections Policies
CREATE POLICY "sections_select_own_khatmah_or_assigned" ON sections FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM khatmahs
            WHERE khatmahs.id = sections.khatmah_id AND (
                auth.uid()::text = khatmahs.creator_id OR
                khatmahs.is_public = true
            )
        ) OR
        auth.uid()::text = assigned_to_id
    );

CREATE POLICY "sections_update_own_khatmah_or_assigned" ON sections FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM khatmahs
            WHERE khatmahs.id = sections.khatmah_id AND
            auth.uid()::text = khatmahs.creator_id
        ) OR
        auth.uid()::text = assigned_to_id
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM khatmahs
            WHERE khatmahs.id = sections.khatmah_id AND
            auth.uid()::text = khatmahs.creator_id
        ) OR
        auth.uid()::text = assigned_to_id
    );

-- ============================================
-- 5. Create Trigger Functions
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. Create Triggers
-- ============================================

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_khatmahs_updated_at
    BEFORE UPDATE ON khatmahs
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sections_updated_at
    BEFORE UPDATE ON sections
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
