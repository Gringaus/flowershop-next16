import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-2xl flex-col items-center px-5 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-moss/10 text-4xl">
          🌷
        </div>
        <h1 className="mt-6 font-display text-4xl font-semibold text-moss">
          Заказ принят!
        </h1>
        {sp.id && (
          <p className="mt-2 text-ink/60">
            Номер вашего заказа: <span className="font-semibold text-ink">#{sp.id}</span>
          </p>
        )}
        <p className="mt-4 max-w-md text-ink/70">
          Спасибо! Наш флорист свяжется с вами в ближайшее время для подтверждения
          деталей и времени доставки.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/catalog" className="btn-primary">Продолжить покупки</Link>
          <Link href="/" className="btn-ghost">На главную</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
