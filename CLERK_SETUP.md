# 🔐 Настройка Clerk Authentication

Clerk защищает админ-панель (`/admin/*`) и требует входа с email/пароль или социальным аккаунтом.

## Быстрый старт (5 минут)

### 1️⃣ Создать Clerk приложение
- Перейди на https://clerk.com
- Нажми **"Sign Up"** и создай аккаунт
- Создай новое приложение (выбери **Next.js**)

### 2️⃣ Скопировать API ключи
- На Clerk dashboard, перейди в **"API Keys"**
- Скопируй:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - `CLERK_SECRET_KEY`

### 3️⃣ Добавить переменные окружения
Создай или обнови `.env.local` в корне проекта:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/admin
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/admin
```

### 4️⃣ Перезагрузи приложение
```bash
npm run dev
```

### 5️⃣ Тестировать
- Открой http://localhost:3000/admin
- Будешь перенаправлен на страницу входа (`/sign-in`)
- Создай аккаунт или войди

---

## ✅ Что защищено

✔️ `/admin/*` — требует аутентификации
✔️ UserButton в админке — выход, профиль
✔️ Middleware — автоматическая проверка при доступе к админке

## ✨ Дополнительные опции

### Включить регистрацию (sign-up)
В Clerk dashboard → **Settings** → **Sign-up options** → включи что хочешь

### Добавить Google/GitHub вход
В Clerk dashboard → **Social Connections** → выбери провайдер

### Кастомизировать внешний вид SignIn компонента
Отредактируй `/src/app/sign-in/page.tsx`:

```tsx
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn 
        appearance={{
          elements: {
            rootBox: "custom-class"
          }
        }}
      />
    </div>
  );
}
```

## 🚨 Проблемы?

**Ошибка: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY не установлен"**
- Убедись, что `.env.local` в корне проекта (не в папке)
- Перезагрузи dev сервер (`npm run dev`)

**Страница входа выглядит странно**
- Это нормально — Clerk использует свой UI
- Кастомизируй через `appearance` props в SignIn/SignUp компонентах

**Нельзя выйти (logout)**
- Нажми на аватар в админке (UserButton) → выбери "Sign Out"
- Будешь перенаправлен на главную страницу

---

## 📚 Документация
- [Clerk Next.js docs](https://clerk.com/docs/quickstarts/nextjs)
- [Middleware](https://clerk.com/docs/references/nextjs/clerk-middleware)
- [UserButton](https://clerk.com/docs/components/user-button)
