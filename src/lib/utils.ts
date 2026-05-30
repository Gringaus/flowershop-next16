// Форматирование цены в рублях
export function formatPrice(rub: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(rub);
}

export function formatDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateShort(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

// Статусы онлайн-заказов
export const ORDER_STATUSES = [
  { value: 'new', label: 'Новый', color: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Подтверждён', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'assembling', label: 'Сборка', color: 'bg-amber-100 text-amber-800' },
  { value: 'delivering', label: 'Доставка', color: 'bg-purple-100 text-purple-800' },
  { value: 'done', label: 'Выполнен', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Отменён', color: 'bg-red-100 text-red-700' },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]['value'];

export function statusMeta(value: string) {
  return ORDER_STATUSES.find((s) => s.value === value) ?? ORDER_STATUSES[0];
}

export const LOW_STOCK_THRESHOLD = 5;
