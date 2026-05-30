// ===== Database Models =====

export type Category = {
  id: number;
  name: string;
  slug: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  costPrice: number;
  imageUrl: string;
  stock: number;
  active: boolean;
  categoryId: number;
  category?: Category;
  createdAt: Date;
};

export type OrderStatus = 'new' | 'confirmed' | 'assembling' | 'delivering' | 'done' | 'cancelled';

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number | null;
  productName: string;
  price: number;
  qty: number;
};

export type Order = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  comment: string;
  deliveryDate: string;
  status: OrderStatus;
  total: number;
  createdAt: Date;
  items?: OrderItem[];
};

export type SaleItem = {
  id: number;
  saleId: number;
  productId: number | null;
  productName: string;
  price: number;
  qty: number;
};

export type Sale = {
  id: number;
  total: number;
  discount: number;
  paymentMethod: 'cash' | 'card';
  cashier: string;
  createdAt: Date;
  items?: SaleItem[];
};

// ===== Cart State =====

export type CartItem = {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  qty: number;
};

export type CartState = {
  items: CartItem[];
  total: number;
};

// ===== API Request/Response Types =====

export type CreateOrderRequest = {
  customerName: string;
  phone: string;
  address?: string;
  comment?: string;
  deliveryDate?: string;
  items: Array<{ productId: number; qty: number }>;
};

export type CreateOrderResponse = {
  id: number;
  total: number;
  createdAt: Date;
};

export type UpdateOrderRequest = {
  status: OrderStatus;
};

export type CreateSaleRequest = {
  items: Array<{ productId: number; qty: number }>;
  discount?: number;
  paymentMethod?: 'cash' | 'card';
  cashier?: string;
};

export type CreateProductRequest = {
  name: string;
  description?: string;
  price: number;
  costPrice?: number;
  stock?: number;
  imageUrl?: string;
  categoryId: number;
  active?: boolean;
};

export type UpdateProductRequest = {
  name?: string;
  description?: string;
  price?: number;
  costPrice?: number;
  stock?: number;
  imageUrl?: string;
  categoryId?: number;
  active?: boolean;
};

// ===== Admin User (for future auth) =====

export type AdminUser = {
  id?: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'cashier';
};

// ===== API Error Response =====

export type ApiError = {
  error: string;
  details?: string;
};

// ===== PosTerminal specific types =====

export type PosProduct = Product & {
  category: Category;
};
