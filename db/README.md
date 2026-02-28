# تحويل Khatmah إلى Supabase

شرح الملفات التي تم إضافتها لتحويل تطبيق Khatmah من localStorage إلى Supabase:

## 📁 الملفات المضافة

### 1. ملفات البيئة
- **`.env.local`** - متغيرات البيئة الخاصة بـ Supabase
  ```
  NEXT_PUBLIC_SUPABASE_URL=...
  NEXT_PUBLIC_SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...
  ```

### 2. ملفات قاعدة البيانات
- **`db/schema.sql`** - مخطط الجداول والسياسات الأمنية
- **`db/migrations/001_initial_schema.sql`** - migration الأول مع جميع التفاصيل

### 3. ملفات الكود
- **`lib/supabase.ts`** - عميل Supabase المهيأ
- **`lib/storage-supabase.ts`** - جميع دوال storage المحدثة للعمل مع Supabase
- **`lib/actions.ts`** - Server actions للعمل السلس مع Supabase
- **`lib/migrate.ts`** - سكريبت نقل البيانات من localStorage

### 4. التوثيق
- **`SUPABASE_SETUP.md`** - دليل إعداد Supabase بالخطوات التفصيلية

## 🚀 خطوات البدء السريع

### 1. إعداد Supabase
```bash
# 1. اذهب إلى supabase.com وأنشئ مشروع جديد
# 2. انسخ المفاتيح من Settings → API
# 3. أضفها في .env.local
```

### 2. تثبيت المكتبات
```bash
pnpm add @supabase/supabase-js
```

### 3. إنشاء الجداول
```bash
# انسخ محتوى db/migrations/001_initial_schema.sql
# والصقه في Supabase SQL Editor وشغله
```

### 4. تحديث الـ imports
قم بتغيير في جميع الملفات:
```typescript
// من
import { ... } from '@/lib/storage'

// إلى
import { ... } from '@/lib/actions'
```

### 5. هيّء الدوال async
```typescript
// من
const user = getCurrentUser()

// إلى
const user = await getCurrentUser()
```

## 📊 تنسيق الجداول

### جدول users
```
id (TEXT) - المفتاح الأساسي
username (TEXT) - اسم المستخدم
code (TEXT) - الرمز
created_at (TIMESTAMPTZ)
updated_at (TIMESTAMPTZ)
```

### جدول khatmahs
```
id (TEXT) - المفتاح الأساسي
name (TEXT) - اسم الختمة
code (TEXT) - رمز الختمة
creator_id (TEXT) - معرفة المنشئ
creator_name (TEXT) - اسم المنشئ
is_public (BOOLEAN) - عامة أم خاصة
division_type (VARCHAR) - نوع التقسيم
created_at (TIMESTAMPTZ)
completed_at (TIMESTAMPTZ)
updated_at (TIMESTAMPTZ)
```

### جدول sections
```
id (INTEGER) - رقم القسم
khatmah_id (TEXT) - معرفة الختمة
title (TEXT) - عنوان القسم
description (TEXT) - الوصف
status (VARCHAR) - الحالة
assigned_to (TEXT) - المعين له
assigned_to_id (TEXT) - معرفة المعين له
completed_at (TIMESTAMPTZ)
created_at (TIMESTAMPTZ)
updated_at (TIMESTAMPTZ)
```

## 🔑 الدوال الأساسية

### المستخدمين
- `getCurrentUser()` - الحصول على المستخدم الحالي
- `registerUser(username, code)` - تسجيل مستخدم جديد
- `loginUser(username, code)` - تسجيل دخول
- `isUsernameTaken(username)` - التحقق من توفر الاسم

### الختمات
- `createKhatmah(khatmah)` - إنشاء ختمة
- `getKhatmahById(id)` - الحصول على ختمة برقمها
- `getKhatmahByCode(code)` - الحصول على ختمة برمزها
- `deleteKhatmah(id, userId)` - حذف ختمة
- `getPublicKhatmahs()` - جميع الختمات العامة

### الأقسام
- `selectSection(khatmahId, sectionId, userId, username)` - اختيار قسم
- `completeSection(khatmahId, sectionId, userId)` - إكمال قسم
- `unselectSection(khatmahId, sectionId, userId)` - إلغاء اختيار قسم

## 🛡️ الأمان

تم تفعيل Row Level Security (RLS) لجميع الجداول:
- يمكن للمستخدمين فقط الوصول إلى بياناتهم الخاصة
- الختمات العامة يمكن لأي شخص رؤيتها
- الأقسام المعينة للمستخدم يمكنه فقط الوصول إليها

## 🔄 نقل البيانات

إذا كنت تريد نقل البيانات من localStorage:

```typescript
import { migrateLocalStorageToSupabase, clearLocalStorage } from '@/lib/migrate'

// نقل البيانات
await migrateLocalStorageToSupabase()

// مسح localStorage بعد التأكد من النقل
clearLocalStorage()
```

## ⚙️ المتغيرات البيئية

**مطلوب لإضافة في `.env.local`:**

```env
# URL مشروع Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co

# مفتاح API العام
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# مفتاح خدمة البدور (اختياري - فقط للعمليات من الخادم)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📝 ملاحظات مهمة

1. **Async/Await**: جميع الدوال في `storage-supabase.ts` هي async
2. **الأخطاء**: تُرجع null أو [] في حالة الأخطاء
3. **الأداء**: يتم استخدام indexes لتسريع الاستعلامات
4. **الأمان**: لا تضع مفاتيح sensitive في الكود

## 🐛 استكشاف الأخطاء

### خطأ - "Missing Supabase environment variables"
✅ تأكد من وجود `.env.local` بالمفاتيح الصحيحة

### خطأ - CORS
✅ تحقق من URL و مفاتيح API في Supabase

### خطأ - RLS Policy
✅ تأكد من أن سياسات الأمان تسمح بالعمليات

---

للمزيد من المعلومات، اقرأ `SUPABASE_SETUP.md`
