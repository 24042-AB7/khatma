'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, UserPlus, LogIn } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  getCurrentUser,
  registerUser,
  loginUser,
  isUsernameTaken,
  isCodeTaken,
} from '@/lib/storage-supabase'
import { toast } from 'sonner'

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const initAuth = async () => {
      const user = await getCurrentUser()
      if (user) {
        router.replace('/dashboard')
      } else {
        setLoading(false)
      }
    }
    initAuth()
  }, [router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('يرجى إدخال اسم المستخدم')
      return
    }
    if (code.length < 4) {
      setError('الكود يجب أن يكون 4 أحرف على الأقل')
      return
    }

    if (mode === 'register') {
      if (!email.trim()) {
        setError('يرجى إدخال البريد الإلكتروني')
        return
      }
      if (!email.includes('@')) {
        setError('البريد الإلكتروني غير صحيح')
        return
      }
      const userTaken = await isUsernameTaken(username.trim())
      if (userTaken) {
        setError('اسم المستخدم مُستخدم بالفعل')
        return
      }
      const codeTaken = await isCodeTaken(code)
      if (codeTaken) {
        setError('هذا الكود مُستخدم بالفعل، اختر كودًا آخر')
        return
      }
      const newUser = await registerUser(username.trim(), code, email.trim())
      if (!newUser) {
        setError('حدث خطأ أثناء التسجيل')
        return
      }
      toast.success('تم التسجيل بنجاح')
      router.push('/dashboard')
    } else {
      const user = await loginUser(username.trim(), code)
      if (!user) {
        setError('اسم المستخدم أو الكود غير صحيح')
        return
      }
      toast.success(`مرحبًا ${user.username}`)
      router.push('/dashboard')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex justify-between items-center p-3 sm:p-4">
        <button
          onClick={() => router.push('/forgot-code')}
          className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          نسيت كلمة السر 
        </button>
        <ThemeToggle />
      </div>

      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-4">
        <div className="mb-8 flex flex-col items-center gap-3 w-full max-w-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground text-center">ختمات القرآن الكريم</h1>
          <p className="text-center text-sm text-muted-foreground">
            أنشئ ختمة جماعية أو انضم إلى واحدة وتابع تقدم القراءة
          </p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-6 flex overflow-hidden rounded-lg border border-border bg-secondary">
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); setEmail(''); }}
              className={`flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              تسجيل جديد
            </button>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setEmail(''); }}
              className={`flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LogIn className="h-4 w-4" />
              دخول
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-foreground">
                اسم المستخدم
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل اسم المستخدم"
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:py-2.5 sm:text-sm"
                autoComplete="off"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">
                  البريد الإلكتروني
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="أدخل بريدك الإلكتروني"
                  className="w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:py-2.5 sm:text-sm"
                  autoComplete="email"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  يُستخدم لاسترجاع الكود إذا نسيته
                </p>
              </div>
            )}

            <div>
              <label htmlFor="code" className="mb-1.5 block text-sm font-medium text-foreground">
                الكود
              </label>
              <input
                id="code"
                type="password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="أدخل كود الدخول (4 أحرف على الأقل)"
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 sm:py-2.5 sm:text-sm"
                autoComplete="off"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 min-h-12 w-full sm:py-3 sm:text-sm"
            >
              {mode === 'register' ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  إنشاء حساب
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  تسجيل الدخول
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
