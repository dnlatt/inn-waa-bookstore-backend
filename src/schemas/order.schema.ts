import { z } from 'zod'

export const OrderItemSchema = z.object({
  bookId: z.string(),
  title: z.string(),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive(),
})

export const OrderIdParamSchema = z.object({
  id: z.string().min(1),
})

export const OrderSchema = z.object({
  userId: z.string().optional(),
  items: z.array(OrderItemSchema).min(1),
  totalPrice: z.number().nonnegative(),
  status: z.enum(['pending', 'processing', 'shipped', 'cancelled']).optional(),
})

export const OrderUpdateSchema = z.object({
  userId: z.string().optional(),
  items: z.array(OrderItemSchema).optional(),
  totalPrice: z.number().nonnegative().optional(),
  status: z.enum(['pending', 'processing', 'shipped', 'cancelled']).optional(),
})

export type OrderInput = z.infer<typeof OrderSchema>
