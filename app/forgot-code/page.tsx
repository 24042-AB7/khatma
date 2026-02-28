'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { getUserByEmail, resetUserCode } from '@/lib/storage-supabase'
import { toast } from 'sonner'

export default function ForgotCodePage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [step, setStep] = useState<'email' | 'confirm'>('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [newCode, setNewCode] = useState('')

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!email.trim()) {
      setError('يرجى إدخال البريد الإلكتروني')
      setLoading(false)
      return
    }

    if (!email.includes('@')) {
      setError('البريد الإلكتروني غير صحيح')
      setLoading(false)
      return
    }

    try {
      const foundUser = await getUserByEmail(email.trim())
      if (!foundUser) {
        setError('لم يتم العثور على حساب بهذا البريد الإلكتروني')
        setLoading(false)
        return
      }

      setUser(foundUser)
      setStep('confirm')
      toast.success('تم العثور على حسابك')
    } catch (err) {
      setError('حدث خطأ ما، حاول مجددًا')
    } finally {
      setLoading(false)
    }
  }

  async function handleCodeReset(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!newCode.trim() || newCode.length < 4) {
      setError('الكود يجب أن يكون 4 أحرف على الأقل')
      setLoading(false)
      return
    }

    try {
      const success = await resetUserCode(user.id, newCode)
      if (!success) {
        setError('حدث خطأ أثناء تحديث الكود')
        setLoading(false)
        return
      }

      toast.success('تم تحديث الكود بنجاح')
      setTimeout(() => {
        router.push('/')
      }, 1500)
    } catch (err) {
      setError('حدث خطأ ما، حاول مجددًا')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="flex justify-between items-center p-3 sm:p-4">
        <button
          onClick={() => router.push('/')}
          className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <ThemeToggle />
      </div>

      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-4">
        <div className="mb-8 flex flex-col items-center gap-3 w-full max-w-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-foreground text-center">استرجاع الكود</h1>
          <p className="text-center text-sm text-muted-foreground">
            أدخل البريد الإلكتروني المسجل لديك لاستعادة كود الدخول
          </p>
        </div>

        <div className="w-full max-w-sm">
          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="flex flex-col gap-4">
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
              </div>

              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 min-h-12 w-full sm:py-3 sm:text-sm disabled:opacity-50"
              >
                {loading ? 'جاري البحث...' : 'البحث عن الحساب'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCodeReset} className="flex flex-col gap-4">
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-sm text-foreground">
                  <span className="font-semibold">اسم المستخدم:</span> {user?.username}
                </p>
              </div>

              <div>
                <label htmlFor="new-code" className="mb-1.5 block text-sm font-medium text-foreground">
                  الكود الجديد
                </label>
                <input
                  id="new-code"
                  type="password"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="أدخل كود جديد (4 أحرف على الأقل)"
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
                disabled={loading}
                className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 min-h-12 w-full sm:py-3 sm:text-sm disabled:opacity-50"
              >
                {loading ? 'جاري التحديث...' : 'تحديث الكود'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('email')
                  setEmail('')
                  setNewCode('')
                  setError('')
                  setUser(null)
                }}
                className="text-center text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                العودة للخطوة السابقة
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
