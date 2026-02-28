# Supabase Setup Guide

هذا البرنامج التعليمي سيساعدك في تحويل تطبيق Khatmah من التخزين المحلي (localStorage) إلى قاعدة بيانات Supabase.

## 1. إعداد Supabase

### 1.1 إنشاء حساب Supabase
- اذهب إلى [supabase.com](https://supabase.com)
- اضغط "Start your project"
- سجِّل حسابك أو تسجيل الدخول
- أنشئ مشروعاً جديداً

### 1.2 الحصول على مفاتيح API
بعد إنشاء المشروع:
- اذهب إلى **Settings** → **API**
- انسخ:
  - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
  - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY`

### 1.3 إضافة المفاتيح إلى .env.local
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

## 2. إنشاء الجداول

### 2.1 استخدام SQL Editor
1. في لوحة تحكم Supabase، اذهب إلى **SQL Editor**
2. انقر على **New Query**
3. انسخ محتوى ملف `db/migrations/001_initial_schema.sql`
4. الصقه في محرر SQL
5. اضغط **Run**

### 2.2 التحقق من الجداول
- اذهب إلى **Table Editor**
- يجب أن ترى الجداول التالية:
  - `users`
  - `khatmahs`
  - `sections`

## 3. تثبيت المكتبات المطلوبة

```bash
npm install @supabase/supabase-js
# أو إذا كنت تستخدم pnpm
pnpm add @supabase/supabase-js
```

## 4. تحديث الكود

### 4.1 استبدال import في الملفات
قم بتغيير:
```typescript
// من
import { ... } from '@/lib/storage'

// إلى
import { ... } from '@/lib/storage-supabase'
```

في الملفات التالية:
- `app/page.tsx`
- `app/create/page.tsx`
- `app/dashboard/page.tsx`
- `app/khatmah/[id]/page.tsx`
- أي ملفات أخرى تستخدم دوال storage

### 4.2 تحديث الصراحيات
جميع الدوال في `storage-supabase.ts` هي دوال async، لذا قد تحتاج إلى:
1. إضافة `async` في الحقول المناسبة
2. استخدام `await` عند استدعاء الدوال

مثال:
```typescript
// من
const user = getCurrentUser()

// إلى
const user = await getCurrentUser()
```

## 5. معالجة المصادقة (Authentication)

الخيار الأول: استخدام Supabase Auth عبر Magic Links أو OAuth
```bash
npm install @supabase/auth-ui-react @supabase/auth-ui-shared
```

الخيار الثاني: الاحتفاظ بالمصادقة البسيطة (username + code)
- قم بإنشاء دالة تسجيل دخول مخصصة
- استخدم `supabase.auth.signInAnonymously()` للمستخدمين المجهولين
- أو أضف جدول للمصادقة

## 6. اختبار الاتصال

قم بإنشاء صفحة اختبار بسيطة:

```typescript
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TestPage() {
  const [status, setStatus] = useState('Testing...')

  useEffect(() => {
    async function test() {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .limit(1)

        if (error) {
          setStatus(`Error: ${error.message}`)
        } else {
          setStatus('Connected to Supabase!')
        }
      } catch (err) {
        setStatus(`Connection error: ${err}`)
      }
    }

    test()
  }, [])

  return <div>{status}</div>
}
```

## 7. نقل البيانات القديمة (اختياري)

إذا كان لديك بيانات في localStorage:

```typescript
import { supabase } from '@/lib/supabase'

async function migrateData() {
  // اقرأ البيانات من localStorage
  const users = JSON.parse(localStorage.getItem('khatmah_users') || '[]')
  const khatmahs = JSON.parse(localStorage.getItem('khatmah_list') || '[]')

  // أدخلها إلى Supabase
  if (users.length > 0) {
    const { error } = await supabase
      .from('users')
      .insert(
        users.map((u: any) => ({
          id: u.id,
          username: u.username,
          code: u.code,
        }))
      )
    console.log('Users migrated:', error ? `Error: ${error.message}` : 'Success')
  }

  // كرر نفس العملية للـ khatmahs والـ sections
}
```

## 8. سياسات الأمان (RLS)

تم تضمين سياسات Row Level Security في ملف SQL.

**ملاحظة:** إذا أردت السماح بالوصول بدون تسجيل دخول:

```sql
-- أضف هذه السياسة بدلاً من القيود الحالية
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE khatmahs DISABLE ROW LEVEL SECURITY;
ALTER TABLE sections DISABLE ROW LEVEL SECURITY;
```

**تحذير:** تعطيل RLS قد يشكل خطر أمني!

## 9. حل المشاكل الشائعة

### المشكلة: CORS errors
**الحل:** تأكد من أن المتغيرات البيئية صحيحة

### المشكلة: خطأ في المصادقة
**الحل:** استخدم Supabase Auth أو أنشئ جدول مخصص للمستخدمين

### المشكلة: بطء الأداء
**الحل:** أضف فهارس إضافية (موجودة بالفعل في schema.sql)

## 10. الملفات الجديدة

- `.env.local` - متغيرات البيئة
- `lib/supabase.ts` - عميل Supabase
- `lib/storage-supabase.ts` - جميع الدوال المحدثة للعمل مع Supabase
- `db/schema.sql` - مخطط الجداول
- `db/migrations/001_initial_schema.sql` - migration الأول

---

للحصول على مساعدة إضافية:
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
