import { prisma } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { ExportButtons } from '@/components/ExportButtons';

export const dynamic = 'force-dynamic';

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10);
}
function dayLabel(d: Date) {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'short' }).format(d);
}

export default async function ReportsPage() {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 6);
  weekAgo.setHours(0, 0, 0, 0);

  const [sales, orders, allSaleItems, posAgg, payments, products] = await Promise.all([
    prisma.sale.findMany({
      where: { createdAt: { gte: weekAgo } },
      include: { items: true },
    }),
    prisma.order.findMany({
      include: { items: true },
    }),
    prisma.saleItem.findMany({ select: { productName: true, price: true, qty: true } }),
    prisma.sale.aggregate({ _sum: { total: true, discount: true }, _count: true }),
    prisma.sale.groupBy({
      by: ['paymentMethod'],
      _sum: { total: true },
      _count: true,
    }),
    prisma.product.findMany({ include: { category: true } }),
  ]);

  // Агрегируем строки продаж в JS: выручка = цена × количество
  const itemAgg = new Map<string, { qty: number; revenue: number }>();
  for (const it of allSaleItems) {
    const cur = itemAgg.get(it.productName) ?? { qty: 0, revenue: 0 };
    cur.qty += it.qty;
    cur.revenue += it.price * it.qty;
    itemAgg.set(it.productName, cur);
  }
  const saleItems = [...itemAgg.entries()]
    .map(([productName, v]) => ({ productName, qty: v.qty, revenue: v.revenue }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 6);

  // Выручка по дням за 7 дней
  const days: { label: string; key: string; value: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekAgo);
    d.setDate(weekAgo.getDate() + i);
    days.push({ label: dayLabel(d), key: dayKey(d), value: 0 });
  }
  for (const s of sales) {
    const k = dayKey(new Date(s.createdAt));
    const day = days.find((dd) => dd.key === k);
    if (day) day.value += s.total;
  }
  const maxDay = Math.max(1, ...days.map((d) => d.value));
  const weekTotal = days.reduce((s, d) => s + d.value, 0);

  // Оценка прибыли по всем проданным товарам (касса)
  const costByName = new Map(products.map((p) => [p.name, p.costPrice]));
  let estProfit = 0;
  for (const [name, v] of itemAgg) {
    const cost = (costByName.get(name) ?? 0) * v.qty;
    estProfit += v.revenue - cost;
  }

  const cash = payments.find((p) => p.paymentMethod === 'cash');
  const card = payments.find((p) => p.paymentMethod === 'card');
  const totalPay = (cash?._sum.total ?? 0) + (card?._sum.total ?? 0);

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-moss">Отчёты и аналитика</h1>
          <p className="mt-1 text-ink/60">Продажи через кассу и онлайн-заказы.</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-ink/50 uppercase">Экспорт данных</p>
          <div className="flex flex-wrap gap-3">
            <div className="text-sm">
              <span className="block text-xs text-ink/60 mb-1">Продажи</span>
              <ExportButtons type="sales" data={sales as any} />
            </div>
            <div className="text-sm">
              <span className="block text-xs text-ink/60 mb-1">Заказы</span>
              <ExportButtons type="orders" data={orders as any} />
            </div>
            <div className="text-sm">
              <span className="block text-xs text-ink/60 mb-1">Товары</span>
              <ExportButtons type="products" data={products as any} />
            </div>
          </div>
        </div>
      </header>

      {/* KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Всего продаж (касса)" value={formatPrice(posAgg._sum.total ?? 0)} sub={`${posAgg._count} чеков`} />
        <Kpi label="Выручка за 7 дней" value={formatPrice(weekTotal)} />
        <Kpi label="Скидок выдано" value={formatPrice(posAgg._sum.discount ?? 0)} />
        <Kpi label="Оценка прибыли" value={formatPrice(estProfit)} sub="выручка − закупка" accent />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* График по дням */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-6 font-display text-xl text-moss">Выручка по дням</h2>
          <div className="flex h-56 items-end gap-3">
            {days.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-moss to-moss-light transition-all"
                    style={{ height: `${(d.value / maxDay) * 100}%`, minHeight: d.value > 0 ? '4px' : '0' }}
                    title={formatPrice(d.value)}
                  />
                </div>
                <span className="text-[11px] text-ink/50">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Способы оплаты */}
        <div className="card p-6">
          <h2 className="mb-4 font-display text-xl text-moss">Способы оплаты</h2>
          {totalPay === 0 ? (
            <p className="text-sm text-ink/50">Нет данных.</p>
          ) : (
            <div className="space-y-4">
              <PayBar
                label="💵 Наличные"
                value={cash?._sum.total ?? 0}
                total={totalPay}
                color="bg-moss"
              />
              <PayBar
                label="💳 Карта"
                value={card?._sum.total ?? 0}
                total={totalPay}
                color="bg-terra"
              />
            </div>
          )}
        </div>
      </div>

      {/* Топ товаров */}
      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-display text-xl text-moss">Топ продаваемых товаров</h2>
        {saleItems.length === 0 ? (
          <p className="text-sm text-ink/50">Пока нет продаж.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="py-2">Товар</th>
                <th className="py-2 text-center">Продано, шт</th>
                <th className="py-2 text-right">Выручка</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {saleItems.map((it) => (
                <tr key={it.productName}>
                  <td className="py-2.5 font-medium text-ink">{it.productName}</td>
                  <td className="py-2.5 text-center text-ink/70">{it.qty}</td>
                  <td className="py-2.5 text-right font-semibold text-moss">
                    {formatPrice(it.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">{label}</p>
      <p className={`mt-2 font-display text-2xl font-semibold ${accent ? 'text-terra-dark' : 'text-moss'}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-ink/50">{sub}</p>}
    </div>
  );
}

function PayBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-ink/70">{label}</span>
        <span className="font-semibold text-ink">{formatPrice(value)} · {pct}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
