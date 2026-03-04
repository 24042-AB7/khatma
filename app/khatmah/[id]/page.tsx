'use client'

import { useEffect, useState, useCallback, use } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Copy, Globe, Lock, Users, BookOpen, CheckCircle2, Trash2 } from 'lucide-react'
import { Header } from '@/components/header'
import { SectionItem } from '@/components/section-item'
import {
  getCurrentUser,
  logoutUser,
  getKhatmahById,
  selectSection,
  completeSection,
  unselectSection,
  deleteKhatmah,
} from '@/lib/storage-supabase'
import { getKhatmahProgress } from '@/lib/utility-functions'
import type { User, Khatmah } from '@/lib/types'
import { toast } from 'sonner'

const DIVISION_LABELS: Record<string, string> = {
  '30-juz': '30 جزءًا',
  '60-hizb': '60 حزبًا',
  custom: 'تقسيم مخصص',
}

export default function KhatmahDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [khatmah, setKhatmah] = useState<Khatmah | null>(null)
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const loadKhatmah = useCallback(async () => {
    const data = await getKhatmahById(id)
    setKhatmah(data || null)
  }, [id])

  useEffect(() => {
    const initKhatmah = async () => {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.replace('/')
        return
      }
      setUser(currentUser)
      await loadKhatmah()
      setLoading(false)
    }
    initKhatmah()
  }, [router, loadKhatmah])

  function handleLogout() {
    logoutUser()
    router.replace('/')
  }

  function handleCopyCode() {
    if (!khatmah) return
    
    // Try modern Clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(khatmah.code)
        .then(() => {
          toast.success('تم نسخ رمز الختمة')
        })
        .catch(() => {
          fallbackCopy(khatmah.code)
        })
    } else {
      // Fallback for older mobile browsers
      fallbackCopy(khatmah.code)
    }
  }
  
  function fallbackCopy(text: string) {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.visibility = 'hidden'
    document.body.appendChild(textarea)
    textarea.select()
    try {
      document.execCommand('copy')
      toast.success('تم نسخ رمز الختمة')
    } catch {
      toast.error('فشل نسخ الرمز')
    }
    document.body.removeChild(textarea)
  }

  async function handleSelect(sectionId: number) {
    if (!user || !khatmah) return
    await selectSection(khatmah.id, sectionId, user.id, user.username)
    await loadKhatmah()
    toast.success('تم اختيار القسم')
  }

  async function handleComplete(sectionId: number) {
    if (!user || !khatmah) return
    await completeSection(khatmah.id, sectionId, user.id)
    await loadKhatmah()
    const updatedKhatmah = await getKhatmahById(khatmah.id)
    if (updatedKhatmah?.completedAt) {
      toast.success('تبارك الله! تمت الختمة بالكامل')
    } else {
      toast.success('بارك الله فيك! تم تسجيل إتمام القراءة')
    }
  }

  async function handleUnselect(sectionId: number) {
    if (!user || !khatmah) return
    await unselectSection(khatmah.id, sectionId, user.id)
    await loadKhatmah()
  }

  async function handleDelete() {
    if (!user || !khatmah) return
    const success = await deleteKhatmah(khatmah.id, user.id)
    if (success) {
      toast.success('تم حذف الختمة بنجاح')
      router.replace('/dashboard')
    } else {
      toast.error('لا يمكنك حذف هذه الختمة')
    }
    setShowDeleteConfirm(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!khatmah) {
    return (
      <div className="min-h-screen bg-background">
        <Header username={user?.username} onLogout={handleLogout} />
        <main className="mx-auto max-w-4xl px-4 py-6">
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <BookOpen className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-bold text-foreground">لم يتم العثور على الختمة</h2>
            <p className="text-sm text-muted-foreground">
              تأكد من صحة الرابط أو الرمز
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-1 text-sm text-primary transition-colors hover:underline"
            >
              <ArrowRight className="h-4 w-4" />
              العودة للوحة التحكم
            </button>
          </div>
        </main>
      </div>
    )
  }

  const progress = getKhatmahProgress(khatmah)
  const completedCount = khatmah.sections.filter((s) => s.status === 'completed').length
  const selectedCount = khatmah.sections.filter((s) => s.status === 'selected').length
  const availableCount = khatmah.sections.filter((s) => s.status === 'available').length

  return (
    <div className="min-h-screen bg-background">
      <Header username={user?.username} onLogout={handleLogout} />

      <main className="mx-auto max-w-4xl px-3 py-4 sm:px-4 sm:py-6">
        <button
          onClick={() => router.push('/dashboard')}
          className="mb-4 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground active:scale-95"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للوحة التحكم
        </button>

        {/* Khatmah Info Card */}
        <div className="mb-6 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-foreground break-words">{khatmah.name}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 font-mono text-xs font-semibold tracking-widest text-muted-foreground transition-colors hover:text-primary active:scale-95"
                    dir="ltr"
                  >
                    {khatmah.code}
                    <Copy className="h-3 w-3" />
                  </button>
                  {khatmah.isPublic ? (
                    <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary flex-shrink-0">
                      <Globe className="h-3 w-3" />
                      عامة
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground flex-shrink-0">
                      <Lock className="h-3 w-3" />
                      خاصة
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground break-words">
                  {DIVISION_LABELS[khatmah.divisionType]} - أنشأها {khatmah.creatorName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {khatmah.completedAt && (
                <span className="flex items-center gap-1 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success whitespace-nowrap">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="hidden sm:inline">مكتملة</span>
                </span>
              )}
              {user?.id === khatmah.creatorId && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive active:scale-95 sm:h-8 sm:w-8"
                  aria-label="حذف الختمة"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>التقدم</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              <div className="h-2 w-2 rounded-full bg-muted-foreground" />
              <span className="text-muted-foreground">متاح: {availableCount}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <div className="h-2 w-2 rounded-full bg-warning" />
              <span className="text-muted-foreground">قيد القراءة: {selectedCount}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <div className="h-2 w-2 rounded-full bg-success" />
              <span className="text-muted-foreground">تمت القراءة: {completedCount}</span>
            </div>
          </div>
        </div>

        {/* Sections List */}
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Users className="h-4 w-4 text-primary flex-shrink-0" />
          قائمة الأقسام
        </h3>
        <div className="flex flex-col gap-2">
          {khatmah.sections.map((section) => (
            <SectionItem
              key={section.id}
              section={section}
              isCurrentUser={section.assignedToId === user?.id}
              onSelect={() => handleSelect(section.id)}
              onComplete={() => handleComplete(section.id)}
              onUnselect={() => handleUnselect(section.id)}
            />
          ))}
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-lg">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-foreground">حذف الختمة</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              هل أنت متأكد من حذف ختمة &quot;{khatmah.name}&quot;؟ سيتم حذفها نهائيًا ولا يمكن التراجع عن ذلك.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                onClick={handleDelete}
                className="flex items-center justify-center rounded-lg bg-destructive px-4 py-3 text-sm font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90 active:scale-95 h-11 sm:h-auto sm:py-2.5"
              >
                نعم، احذف
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex items-center justify-center rounded-lg border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary active:scale-95 h-11 sm:h-auto sm:py-2.5"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
