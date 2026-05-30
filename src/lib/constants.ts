import { OrderStatus } from '@/types';

// ===== Order Status Labels =====
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Новый',
  confirmed: 'Подтвержден',
  assembling: 'Сборка',
  delivering: 'Доставка',
  done: 'Выполнен',
  cancelled: 'Отменен',
};

export const ORDER_STATUS_ICONS: Record<OrderStatus, string> = {
  new: '🆕',
  confirmed: '✅',
  assembling: '📦',
  delivering: '🚚',
  done: '✨',
  cancelled: '❌',
};

// ===== Payment Methods =====
export const PAYMENT_METHODS = {
  cash: 'Наличные',
  card: 'Карта',
} as const;

// ===== UI Constants =====
export const TOAST_DURATION = 1400; // ms for "Added to cart" message
export const DEBOUNCE_DELAY = 300; // ms for search input
export const PAGE_SIZE = 12; // items per page in catalog

// ===== Default Values =====
export const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&h=400&fit=crop';
export const DEFAULT_CASHIER_NAME = 'Кассир';

// ===== Pagination =====
export const ITEMS_PER_PAGE = 12;
export const ADMIN_ITEMS_PER_PAGE = 20;

// ===== API Routes =====
export const API_ROUTES = {
  orders: '/api/orders',
  sales: '/api/sales',
  products: '/api/products',
  upload: '/api/upload',
  search: '/api/products/search',
  track: '/api/orders/track',
} as const;

// ===== Error Messages =====
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Ошибка соединения. Попробуйте позже.',
  INVALID_INPUT: 'Пожалуйста, проверьте введенные данные.',
  NOT_FOUND: 'Товар не найден.',
  OUT_OF_STOCK: 'Товар отсутствует.',
  SERVER_ERROR: 'Ошибка сервера. Попробуйте позже.',
} as const;
