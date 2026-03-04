'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, BookOpen, CheckCircle2, Globe } from 'lucide-react'
import { Header } from '@/components/header'
import { KhatmahCard } from '@/components/khatmah-card'
import {
  getCurrentUser,
  logoutUser,
  getActiveKhatmahs,
  getCompletedKhatmahs,
  getPublicKhatmahs,
  getKhatmahByCode,
} from '@/lib/storage-supabase'
import type { User, Khatmah } from '@/lib/types'
import { toast } from 'sonner'

type TabId = 'mine' | 'completed' | 'public'

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'mine', label: 'الختمات الجارية', icon: BookOpen },
  { id: 'completed', label: 'الختمات المنجزة', icon: CheckCircle2 },
  { id: 'public', label: 'الختمات العامة', icon: Globe },
]

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('mine')
  const [joinCode, setJoinCode] = useState('')
  const [myKhatmahs, setMyKhatmahs] = useState<Khatmah[]>([])
  const [completedKhatmahs, setCompletedKhatmahs] = useState<Khatmah[]>([])
  const [publicKhatmahs, setPublicKhatmahs] = useState<Khatmah[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async (currentUser: User) => {
    const active = await getActiveKhatmahs(currentUser.id)
    const completed = await getCompletedKhatmahs(currentUser.id)
    const publicKhatmahs = await getPublicKhatmahs()
    setMyKhatmahs(active)
    setCompletedKhatmahs(completed)
    setPublicKhatmahs(publicKhatmahs)
  }, [])

  useEffect(() => {
    const initDashboard = async () => {
      const currentUser = await getCurrentUser()
      console.log('[dashboard] currentUser on init', currentUser)
      if (!currentUser) {
        router.replace('/')
        return
      }
      setUser(currentUser)
      await loadData(currentUser)
      setLoading(false)
    }
    initDashboard()
  }, [router, loadData])

  function handleLogout() {
    logoutUser()
    router.replace('/')
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault()
    if (!joinCode.trim()) {
      toast.error('يرجى إدخال رمز الختمة')
      return
    }
    const khatmah = await getKhatmahByCode(joinCode.trim())
    if (!khatmah) {
      toast.error('لم يتم العثور على ختمة بهذا الرمز')
      return
    }
    router.push(`/khatmah/${khatmah.id}`)
  }

  const tabData: Record<TabId, Khatmah[]> = {
    mine: myKhatmahs,
    completed: completedKhatmahs,
    public: publicKhatmahs,
  }

  const emptyMessages: Record<TabId, string> = {
    mine: 'لا توجد ختمات حالية. أنشئ ختمة جديدة أو انضم إلى واحدة!',
    completed: 'لا توجد ختمات منجزة بعد.',
    public: 'لا توجد ختمات عامة متاحة حاليًا.',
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

      <main className="mx-auto max-w-4xl px-3 py-4 sm:px-4 sm:py-6">
        {/* Actions Section */}
        <div className="mb-6 flex flex-col gap-3">
          <form
            onSubmit={handleJoin}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="أدخل رمز الختمة للانضمام"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-3 text-center text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:px-4 sm:py-2.5"
              maxLength={6}
              dir="ltr"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent active:scale-95 h-12 min-w-max sm:h-auto"
            >
              <Search className="h-4 w-4" />
              <span>انضمام</span>
            </button>
          </form>

          <button
            onClick={() => router.push('/create')}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 h-12 w-full sm:h-auto sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            إنشاء ختمة
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex overflow-hidden rounded-lg border border-border bg-secondary">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const count = tabData[tab.id].length
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition-colors sm:text-sm sm:px-3 sm:py-2.5 ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                      activeTab === tab.id
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* List */}
        <div className="flex flex-col gap-3">
          {tabData[activeTab].length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card py-12 px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <BookOpen className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">{emptyMessages[activeTab]}</p>
            </div>
          ) : (
            tabData[activeTab].map((khatmah) => (
              <KhatmahCard key={khatmah.id} khatmah={khatmah} />
            ))
          )}
        </div>
      </main>
    </div>
  )
}
