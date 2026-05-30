import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatPrice, formatDate, statusMeta, LOW_STOCK_THRESHOLD } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function AdminDashboard() {
  const today = startOfToday();

  const [salesToday, allSalesAgg, newOrders, lowStock, recentOrders, recentSales] =
    await Promise.all([
      prisma.sale.aggregate({
        _sum: { total: true },
        _count: true,
        where: { createdAt: { gte: today } },
      }),
      prisma.sale.aggregate({ _sum: { total: true }, _count: true }),
      prisma.order.count({ where: { status: 'new' } }),
      prisma.product.count({
        where: { active: true, stock: { lte: LOW_STOCK_THRESHOLD } },
      }),
      prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.sale.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);

  const kpis = [
    {
      label: 'Выручка кассы сегодня',
      value: formatPrice(salesToday._sum.total ?? 0),
      sub: `${salesToday._count} продаж`,
    },
    {
      label: 'Всего продано (касса)',
      value: formatPrice(allSalesAgg._sum.total ?? 0),
      sub: `${allSalesAgg._count} чеков`,
    },
    {
      label: 'Новые онлайн-заказы',
      value: String(newOrders),
      sub: 'требуют обработки',
      href: '/admin/orders',
    },
    {
      label: 'Заканчиваются на складе',
      value: String(lowStock),
      sub: `остаток ≤ ${LOW_STOCK_THRESHOLD}`,
      href: '/admin/inventory',
      alert: lowStock > 0,
    },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-moss">Дашборд</h1>
        <p className="mt-1 text-ink/60">Общая картина по магазину на сегодня.</p>
      </header>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const card = (
            <div
              className={`card p-5 ${k.alert ? 'ring-1 ring-terra/40' : ''}`}
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">
                {k.label}
              </p>
              <p className={`mt-2 font-display text-3xl font-semibold ${k.alert ? 'text-terra-dark' : 'text-moss'}`}>
                {k.value}
              </p>
              <p className="mt-1 text-xs text-ink/50">{k.sub}</p>
            </div>
          );
          return k.href ? (
            <Link key={k.label} href={k.href}>{card}</Link>
          ) : (
            <div key={k.label}>{card}</div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Последние заказы */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-moss">Последние онлайн-заказы</h2>
            <Link href="/admin/orders" className="text-sm text-terra hover:underline">
              Все →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-ink/50">Заказов пока нет.</p>
          ) : (
            <ul className="space-y-3">
              {recentOrders.map((o) => {
                const s = statusMeta(o.status);
                return (
                  <li key={o.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-ink">#{o.id} · {o.customerName}</p>
                      <p className="text-xs text-ink/50">{formatDate(o.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${s.color}`}>{s.label}</span>
                      <span className="font-semibold text-moss">{formatPrice(o.total)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Последние продажи */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-moss">Последние продажи (касса)</h2>
            <Link href="/admin/pos" className="text-sm text-terra hover:underline">
              Открыть кассу →
            </Link>
          </div>
          {recentSales.length === 0 ? (
            <p className="text-sm text-ink/50">Продаж пока нет.</p>
          ) : (
            <ul className="space-y-3">
              {recentSales.map((s) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-ink">Чек #{s.id}</p>
                    <p className="text-xs text-ink/50">
                      {formatDate(s.createdAt)} · {s.paymentMethod === 'card' ? 'Карта' : 'Наличные'}
                    </p>
                  </div>
                  <span className="font-semibold text-moss">{formatPrice(s.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
