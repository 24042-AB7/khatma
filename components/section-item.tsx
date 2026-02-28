'use client'

import { Check, Hand, Minus } from 'lucide-react'
import type { Section } from '@/lib/types'

interface SectionItemProps {
  section: Section
  isCurrentUser: boolean
  onSelect: () => void
  onComplete: () => void
  onUnselect: () => void
}

export function SectionItem({
  section,
  isCurrentUser,
  onSelect,
  onComplete,
  onUnselect,
}: SectionItemProps) {
  const statusConfig = {
    available: {
      bg: 'bg-secondary',
      border: 'border-border',
      dot: 'bg-muted-foreground',
      label: 'متاح',
      labelColor: 'text-muted-foreground',
    },
    selected: {
      bg: 'bg-warning/5',
      border: 'border-warning/30',
      dot: 'bg-warning',
      label: 'قيد القراءة',
      labelColor: 'text-warning-foreground',
    },
    completed: {
      bg: 'bg-success/5',
      border: 'border-success/30',
      dot: 'bg-success',
      label: 'تمت القراءة',
      labelColor: 'text-success',
    },
  }

  const config = statusConfig[section.status]

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border ${config.border} ${config.bg} px-3 py-4 sm:px-4 sm:py-3 transition-all`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className={`h-2.5 w-2.5 rounded-full flex-shrink-0 mt-1 ${config.dot}`} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground break-words">{section.title}</p>
          {section.description && (
            <p className="mt-0.5 text-xs text-muted-foreground break-words">{section.description}</p>
          )}
          {section.assignedTo && (
            <p className="mt-0.5 text-xs text-muted-foreground break-words">
              {section.status === 'completed' ? 'قرأه: ' : 'اختاره: '}
              {section.assignedTo}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-medium ${config.labelColor} flex-shrink-0`}>
          {config.label}
        </span>

        {section.status === 'available' && (
          <button
            onClick={onSelect}
            className="flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 h-10 min-w-max sm:px-3 sm:py-1.5 sm:h-auto"
          >
            <Hand className="h-3 w-3" />
            <span>اختيار</span>
          </button>
        )}

        {section.status === 'selected' && isCurrentUser && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={onComplete}
              className="flex items-center justify-center gap-1 rounded-md bg-success px-3 py-2 text-xs font-medium text-success-foreground transition-colors hover:bg-success/90 active:scale-95 h-10 min-w-max sm:px-3 sm:py-1.5 sm:h-auto"
            >
              <Check className="h-3 w-3" />
              <span>تم</span>
            </button>
            <button
              onClick={onUnselect}
              className="flex items-center justify-center gap-1 rounded-md bg-secondary px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-95 h-10 min-w-max sm:px-2 sm:py-1.5 sm:h-auto"
              aria-label="إلغاء الاختيار"
            >
              <Minus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
