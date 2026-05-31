'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Toast } from '@/components/Toast';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok) {
        setToastMessage('✓ Вход выполнен');
        setShowToast(true);
        setPassword('');
        setTimeout(() => {
          router.push('/admin');
        }, 500);
      } else {
        setToastMessage('✕ Неверный пароль');
        setShowToast(true);
        setPassword('');
      }
    } catch (err) {
      setToastMessage('✕ Ошибка при входе');
      setShowToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-4xl font-semibold text-moss">🌿 Флёр</h1>
          <p className="mt-2 text-ink/60">Панель управления</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Пароль администратора</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                disabled={isLoading}
                className="input w-full"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !password}
              className="btn-primary w-full"
            >
              {isLoading ? '⏳ Вход...' : '🔓 Войти'}
            </button>
          </form>

          <div className="mt-6 border-t border-ink/10 pt-4">
            <p className="text-center text-xs text-ink/50">
              Для разработки используйте пароль из .env.local
            </p>
            <p className="mt-2 text-center text-xs text-ink/40">
              Переменная: ADMIN_PASSWORD
            </p>
          </div>
        </div>
      </div>

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastMessage.includes('✕') ? 'error' : 'success'}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
