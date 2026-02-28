'use client'

import Link from 'next/link'
import { BookOpen, Users, Lock, Globe, CheckCircle2 } from 'lucide-react'
import type { Khatmah } from '@/lib/types'
import { getKhatmahProgress } from '@/lib/storage'

interface KhatmahCardProps {
  khatmah: Khatmah
}

const DIVISION_LABELS: Record<string, string> = {
  '30-juz': '30 جزءًا',
  '60-hizb': '60 حزبًا',
  custom: 'تقسيم مخصص',
}

export function KhatmahCard({ khatmah }: KhatmahCardProps) {
  const progress = getKhatmahProgress(khatmah)
  const completed = khatmah.sections.filter((s) => s.status === 'completed').length
  const total = khatmah.sections.length
  const isCompleted = !!khatmah.completedAt

  return (
    <Link
      href={`/khatmah/${khatmah.id}`}
      className="group block rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.98]"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground break-words">{khatmah.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground" dir="ltr">
                {khatmah.code}
              </span>
              {khatmah.isPublic ? (
                <Globe className="h-3 w-3 text-primary flex-shrink-0" />
              ) : (
                <Lock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              )}
              <span className="text-[10px] text-muted-foreground">
                {DIVISION_LABELS[khatmah.divisionType]}
              </span>
            </div>
          </div>
        </div>
        {isCompleted && (
          <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-medium text-success flex-shrink-0">
            <CheckCircle2 className="h-3 w-3" />
            <span className="hidden sm:inline">مكتملة</span>
          </span>
        )}
      </div>

      <div className="mt-3">
        <div className="flex flex-col gap-2 text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {khatmah.creatorName}
            </span>
            <span className="flex-shrink-0">
              {completed} / {total}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  )
}
