import Link from 'next/link';
import type { ReactNode } from 'react';
import LogoutButton from './logout-button';

const NAV = [
  { href: '/admin', label: 'Дашборд', icon: '📊' },
  { href: '/admin/pos', label: 'Касса', icon: '🧾' },
  { href: '/admin/orders', label: 'Онлайн-заказы', icon: '📦' },
  { href: '/admin/inventory', label: 'Склад и товары', icon: '🌿' },
  { href: '/admin/reports', label: 'Отчёты', icon: '📈' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-cream lg:flex">
      {/* Боковое меню */}
      <aside className="border-b border-ink/10 bg-moss text-paper lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <div>
              <p className="font-display text-xl font-semibold leading-none">Флёр</p>
              <p className="text-xs text-paper/60">Панель управления</p>
            </div>
          </div>
          <div className="lg:hidden">
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-3 lg:pb-0">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium text-paper/85 transition hover:bg-paper/10"
            >
              <span>{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden space-y-3 border-t border-paper/10 px-6 py-4 lg:block">
          <LogoutButton />
          <Link href="/" className="block text-xs text-paper/60 hover:text-paper">
            ← Вернуться на сайт
          </Link>
        </div>
      </aside>

      <main className="flex-1 px-5 py-8 lg:px-10">{children}</main>
    </div>
  );
}
