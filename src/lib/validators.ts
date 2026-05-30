import { z } from 'zod';
import type { OrderStatus } from '@/types';

// ===== Order Validators =====

export const CreateOrderSchema = z.object({
  customerName: z.string().min(1, 'Имя обязательно').max(100),
  phone: z.string().min(1, 'Телефон обязателен').max(20),
  address: z.string().max(200).optional().default(''),
  comment: z.string().max(500).optional().default(''),
  deliveryDate: z.string().optional().default(''),
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      qty: z.number().int().positive(),
    })
  ).min(1, 'Минимум один товар в заказе'),
});

export const UpdateOrderSchema = z.object({
  status: z.enum(['new', 'confirmed', 'assembling', 'delivering', 'done', 'cancelled']),
});

// ===== Sale Validators =====

export const CreateSaleSchema = z.object({
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      qty: z.number().int().positive(),
    })
  ).min(1, 'Минимум один товар в продаже'),
  discount: z.number().int().min(0).optional().default(0),
  paymentMethod: z.enum(['cash', 'card']).optional().default('cash'),
  cashier: z.string().max(100).optional().default('Кассир'),
});

// ===== Product Validators =====

export const CreateProductSchema = z.object({
  name: z.string().min(1, 'Имя товара обязательно').max(100),
  description: z.string().max(1000).optional().default(''),
  price: z.number().int().positive('Цена должна быть положительной'),
  costPrice: z.number().int().min(0).optional().default(0),
  stock: z.number().int().min(0).optional().default(0),
  imageUrl: z.string().url('Неверный URL изображения').optional().default(''),
  categoryId: z.number().int().positive('Категория обязательна'),
  active: z.boolean().optional().default(true),
});

export const UpdateProductSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).optional(),
  price: z.number().int().positive().optional(),
  costPrice: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
  categoryId: z.number().int().positive().optional(),
  active: z.boolean().optional(),
}).strict().refine(obj => Object.keys(obj).length > 0, {
  message: 'Нужно указать хотя бы одно поле для обновления',
});

// ===== Export types for use in components =====

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderInput = z.infer<typeof UpdateOrderSchema>;
export type CreateSaleInput = z.infer<typeof CreateSaleSchema>;
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
