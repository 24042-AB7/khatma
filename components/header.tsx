'use client'

import { BookOpen, LogOut } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'
import Link from 'next/link'

interface HeaderProps {
  username?: string
  onLogout?: () => void
}

export function Header({ username, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary min-w-0">
          <BookOpen className="h-6 w-6 flex-shrink-0" />
          <h1 className="text-base sm:text-lg font-bold truncate">ختمات القرآن</h1>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {username && (
            <span className="text-sm font-medium text-muted-foreground truncate max-w-[8rem] sm:max-w-[12rem]">
              {username}
            </span>
          )}
          <ThemeToggle />
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary text-secondary-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-95 sm:h-9 sm:w-9"
              aria-label="تسجيل الخروج"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
