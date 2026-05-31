'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { formatPrice, LOW_STOCK_THRESHOLD } from '@/lib/utils';
import { logger } from '@/lib/logger';
import { ImageUpload } from './ImageUpload';
import type { Product, Category } from '@/types';

export default function InventoryManager({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const patch = useCallback(async (id: number, data: Record<string, unknown>) => {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка при обновлении товара');
      }
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      logger.error(`Failed to update product #${id}`, err);
      setError(msg);
    } finally {
      setBusy(null);
    }
  }, [router]);

  const adjustStock = useCallback((p: Product, delta: number) =>
    patch(p.id, { stock: Math.max(0, p.stock + delta) })
  , [patch]);

  const lowCount = products.filter((p) => p.active && p.stock <= LOW_STOCK_THRESHOLD).length;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-moss">Склад и товары</h1>
          <p className="mt-1 text-ink/60">
            {products.length} позиций
            {lowCount > 0 && (
              <span className="ml-2 text-terra-dark">· {lowCount} заканчиваются</span>
            )}
          </p>
        </div>
        <button onClick={() => setShowForm((s) => !s)} className="btn-primary">
          {showForm ? 'Закрыть' : '+ Добавить товар'}
        </button>
      </header>

      {error && (
        <div className="card mb-4 bg-terra/10 p-4 text-terra">
          {error}
          <button onClick={() => setError(null)} className="float-right text-terra/50 hover:text-terra">✕</button>
        </div>
      )}

      {showForm && (
        <ProductForm
          categories={categories}
          onDone={() => {
            setShowForm(false);
            router.refresh();
          }}
        />
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-moss/5 text-left text-xs uppercase tracking-wide text-ink/50">
              <tr>
                <th className="px-4 py-3">Товар</th>
                <th className="px-4 py-3">Категория</th>
                <th className="px-4 py-3 text-right">Цена</th>
                <th className="px-4 py-3 text-center">Остаток</th>
                <th className="px-4 py-3 text-center">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {products.map((p) => {
                const low = p.stock <= LOW_STOCK_THRESHOLD;
                return (
                  <tr key={p.id} className={busy === p.id ? 'opacity-50' : ''}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Image
                          src={p.imageUrl}
                          alt={p.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <span className="font-medium text-ink">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/60">{p.category?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-right">
                      <input
                        type="number"
                        defaultValue={p.price}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v !== p.price) patch(p.id, { price: v });
                        }}
                        className="input w-24 py-1 text-right"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => adjustStock(p, -1)}
                          className="h-7 w-7 rounded-full border border-ink/15 hover:bg-ink/5"
                        >
                          −
                        </button>
                        <span
                          className={`w-10 text-center font-semibold ${
                            low ? 'text-terra-dark' : 'text-ink'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          onClick={() => adjustStock(p, 1)}
                          className="h-7 w-7 rounded-full border border-ink/15 hover:bg-ink/5"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => patch(p.id, { active: !p.active })}
                        className={`badge ${
                          p.active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-ink/10 text-ink/50'
                        }`}
                      >
                        {p.active ? 'На витрине' : 'Скрыт'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-xs text-ink/40">
        Совет: измените цену в поле и кликните вне него, чтобы сохранить. Кнопками
        −/+ корректируйте остаток. Клик по статусу скрывает/показывает товар на сайте.
      </p>
    </div>
  );
}

function ProductForm({
  categories,
  onDone,
}: {
  categories: Category[];
  onDone: () => void;
}) {
  const [f, setF] = useState({
    name: '',
    price: '',
    costPrice: '',
    stock: '',
    categoryId: String(categories[0]?.id ?? ''),
    imageUrl: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upd = useCallback((k: string, v: string) =>
    setF((s) => ({ ...s, [k]: v }))
  , []);

  const save = async () => {
    if (!f.name.trim()) {
      setError('Укажите название товара');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.name,
          price: Number(f.price) || 0,
          costPrice: Number(f.costPrice) || 0,
          stock: Number(f.stock) || 0,
          categoryId: Number(f.categoryId),
          imageUrl: f.imageUrl,
          description: f.description,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка при создании товара');
      }
      logger.info('Product created successfully');
      onDone();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      logger.error('Failed to create product', err);
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card mb-6 grid gap-4 p-6 md:grid-cols-2">
      {error && (
        <div className="md:col-span-2 bg-terra/10 p-3 text-terra text-sm rounded">
          {error}
        </div>
      )}
      <div className="md:col-span-2">
        <label className="label">Название *</label>
        <input className="input" value={f.name} onChange={(e) => upd('name', e.target.value)} />
      </div>
      <div>
        <label className="label">Цена продажи, ₽</label>
        <input type="number" className="input" value={f.price} onChange={(e) => upd('price', e.target.value)} />
      </div>
      <div>
        <label className="label">Закупочная цена, ₽</label>
        <input type="number" className="input" value={f.costPrice} onChange={(e) => upd('costPrice', e.target.value)} />
      </div>
      <div>
        <label className="label">Остаток, шт</label>
        <input type="number" className="input" value={f.stock} onChange={(e) => upd('stock', e.target.value)} />
      </div>
      <div>
        <label className="label">Категория</label>
        <select className="input" value={f.categoryId} onChange={(e) => upd('categoryId', e.target.value)}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="label mb-2">Изображение товара</label>
        <ImageUpload
          currentImageUrl={f.imageUrl}
          onSuccess={(url) => upd('imageUrl', url)}
        />
      </div>
      <div className="md:col-span-2">
        <label className="label text-xs text-ink/50">или введите ссылку вручную</label>
        <input className="input" value={f.imageUrl} onChange={(e) => upd('imageUrl', e.target.value)} placeholder="https://..." />
      </div>
      <div className="md:col-span-2">
        <label className="label">Описание</label>
        <textarea className="input min-h-20" value={f.description} onChange={(e) => upd('description', e.target.value)} />
      </div>
      <div className="md:col-span-2">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'Сохранение...' : 'Сохранить товар'}
        </button>
      </div>
    </div>
  );
}
