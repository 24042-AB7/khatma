'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Plus, Trash2, Copy } from 'lucide-react'
import { Header } from '@/components/header'
import { getCurrentUser, logoutUser, createKhatmah } from '@/lib/storage-supabase'
import { generateKhatmahCode } from '@/lib/utility-functions'
import { generateJuzSections, generateHizbSections, generateCustomSections } from '@/lib/quran-data'
import type { User, DivisionType } from '@/lib/types'
import { toast } from 'sonner'

interface CustomSection {
  title: string
  description: string
}

const DIVISION_OPTIONS: { value: DivisionType; label: string; desc: string }[] = [
  { value: '30-juz', label: '30 جزءًا', desc: 'تقسيم القرآن إلى 30 جزءًا' },
  { value: '60-hizb', label: '60 حزبًا', desc: 'تقسيم القرآن إلى 60 حزبًا' },
  { value: 'custom', label: 'تقسيم مخصص', desc: 'حدد عدد الأقسام ومحتوى كل قسم' },
]

export default function CreatePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [khatmahCode] = useState(() => generateKhatmahCode()) // generateKhatmahCode is local utility
  const [khatmahName, setKhatmahName] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [divisionType, setDivisionType] = useState<DivisionType>('30-juz')
  const [customSections, setCustomSections] = useState<CustomSection[]>([
    { title: '', description: '' },
    { title: '', description: '' },
  ])

  useEffect(() => {
    const initCreate = async () => {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.replace('/')
        return
      }
      setUser(currentUser)
      setLoading(false)
    }
    initCreate()
  }, [router])

  function handleLogout() {
    logoutUser()
    router.replace('/')
  }

  function addCustomSection() {
    setCustomSections((prev) => [...prev, { title: '', description: '' }])
  }

  function removeCustomSection(index: number) {
    if (customSections.length <= 2) {
      toast.error('يجب أن يكون هناك قسمان على الأقل')
      return
    }
    setCustomSections((prev) => prev.filter((_, i) => i !== index))
  }

  function updateCustomSection(index: number, field: 'title' | 'description', value: string) {
    setCustomSections((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    )
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(khatmahCode)
    toast.success('تم نسخ رمز الختمة')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!user) return

    if (!khatmahName.trim()) {
      toast.error('يرجى إدخال اسم الختمة')
      return
    }

    let sections
    if (divisionType === '30-juz') {
      sections = generateJuzSections()
    } else if (divisionType === '60-hizb') {
      sections = generateHizbSections()
    } else {
      // validate custom sections
      const hasEmptyTitle = customSections.some((s) => !s.title.trim())
      if (hasEmptyTitle) {
        toast.error('يرجى ملء عنوان كل قسم')
        return
      }
      sections = generateCustomSections(
        customSections.map((s) => ({
          title: s.title.trim(),
          description: s.description.trim() || undefined,
        }))
      )
    }

    const khatmah = await createKhatmah({
      name: khatmahName.trim(),
      code: khatmahCode,
      creatorId: user.id,
      creatorName: user.username,
      isPublic,
      divisionType,
      sections,
    })

    if (!khatmah) {
      toast.error('حدث خطأ أثناء إنشاء الختمة')
      return
    }

    toast.success('تم إنشاء الختمة بنجاح')
    router.push(`/khatmah/${khatmah.id}`)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header username={user?.username} onLogout={handleLogout} />

      <main className="mx-auto max-w-2xl px-3 py-4 sm:px-4 sm:py-6">
        <button
          onClick={() => router.push('/dashboard')}
          className="mb-4 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground active:scale-95"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للوحة التحكم
        </button>

        <h2 className="mb-6 text-xl font-bold text-foreground">إنشاء ختمة جديدة</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Khatmah Name */}
          <div className="rounded-xl border border-border bg-card p-4">
            <label htmlFor="khatmah-name" className="mb-2 block text-sm font-medium text-foreground">
              اسم الختمة
            </label>
            <input
              id="khatmah-name"
              type="text"
              value={khatmahName}
              onChange={(e) => setKhatmahName(e.target.value)}
              placeholder="مثال: ختمة شهر رمضان، ختمة لروح فلان..."
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:py-2.5 sm:text-sm"
            />
          </div>

          {/* Khatmah Code */}
          <div className="rounded-xl border border-border bg-card p-4">
            <label className="mb-2 block text-sm font-medium text-foreground">
              رمز الختمة
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <span className="rounded-lg bg-secondary px-4 py-3 font-mono text-lg font-bold tracking-widest text-foreground text-center flex-1 sm:py-2.5" dir="ltr">
                {khatmahCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center justify-center gap-1 rounded-lg bg-secondary px-4 py-3 text-sm text-muted-foreground transition-colors hover:text-foreground active:scale-95 h-12 min-w-max sm:px-3 sm:py-2.5 sm:h-auto"
              >
                <Copy className="h-4 w-4" />
                <span>نسخ</span>
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              شارك هذا الرمز مع الآخرين ليتمكنوا من الانضمام إلى الختمة
            </p>
          </div>

          {/* Public/Private Toggle */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-medium text-foreground">
                  نوع الختمة
                </label>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {isPublic
                    ? 'الختمة العامة تظهر في الصفحة الرئيسية ويمكن لأي شخص الانضمام'
                    : 'الختمة الخاصة لا يمكن الانضمام إليها إلا بالرمز'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPublic(!isPublic)}
                className={`relative h-7 w-12 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-ring/20 ${
                  isPublic ? 'bg-primary' : 'bg-input'
                }`}
                role="switch"
                aria-checked={isPublic}
                aria-label="ختمة عامة"
              >
                <span
                  className={`absolute top-0.5 block h-6 w-6 rounded-full bg-card shadow-sm transition-transform ${
                    isPublic ? 'start-0.5' : 'start-[calc(100%-1.625rem)]'
                  }`}
                />
              </button>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isPublic
                    ? 'bg-primary/10 text-primary'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {isPublic ? 'عامة' : 'خاصة'}
              </span>
            </div>
          </div>

          {/* Division Type */}
          <div className="rounded-xl border border-border bg-card p-4">
            <label className="mb-3 block text-sm font-medium text-foreground">
              نوع التقسيم
            </label>
            <div className="flex flex-col gap-2">
              {DIVISION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDivisionType(option.value)}
                  className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-start transition-all ${
                    divisionType === option.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div
                    className={`mt-0.5 h-4 w-4 rounded-full border-2 flex-shrink-0 ${
                      divisionType === option.value
                        ? 'border-primary bg-primary'
                        : 'border-muted-foreground'
                    }`}
                  >
                    {divisionType === option.value && (
                      <div className="flex h-full w-full items-center justify-center">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{option.label}</p>
                    <p className="text-xs text-muted-foreground">{option.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Sections */}
          {divisionType === 'custom' && (
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <label className="text-sm font-medium text-foreground">
                  الأقسام ({customSections.length})
                </label>
                <button
                  type="button"
                  onClick={addCustomSection}
                  className="flex items-center justify-center gap-1 rounded-md bg-primary/10 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/20 active:scale-95 h-10 min-w-max"
                >
                  <Plus className="h-3 w-3" />
                  <span>إضافة قسم</span>
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {customSections.map((section, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border bg-background p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        القسم {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCustomSection(index)}
                        className="text-muted-foreground transition-colors hover:text-destructive active:scale-95"
                        aria-label={`حذف القسم ${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={section.title}
                      onChange={(e) => updateCustomSection(index, 'title', e.target.value)}
                      placeholder="عنوان القسم (مثال: الجزء الأول)"
                      className="mb-2 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:text-sm"
                    />
                    <textarea
                      value={section.description}
                      onChange={(e) => updateCustomSection(index, 'description', e.target.value)}
                      placeholder="وصف القسم (مثال: من سورة البقرة آية 1 إلى آية 141)"
                      rows={2}
                      className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 min-h-12 w-full sm:py-3.5 sm:text-sm"
          >
            <Plus className="h-5 w-5" />
            إنشاء الختمة
          </button>
        </form>
      </main>
    </div>
  )
}
