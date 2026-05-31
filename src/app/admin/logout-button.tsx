'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
    } catch (err) {
      console.error('Logout failed:', err);
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className="w-full rounded-lg border border-paper/20 bg-paper/10 px-3 py-2 text-sm font-medium text-paper transition hover:bg-paper/20 disabled:opacity-50"
    >
      {isLoading ? '🔄 Выход...' : '🚪 Выход'}
    </button>
  );
}
