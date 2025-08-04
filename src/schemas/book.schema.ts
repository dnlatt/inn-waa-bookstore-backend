import { z } from 'zod'

export const BookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  description: z.string().optional(),
  price: z.number().nonnegative('Price must be zero or positive'),
  stock: z.number().int().nonnegative('Stock must be zero or positive integer'),
  imageUrl: z.string().url('Image URL must be valid').optional(),
  categoryId: z.string().optional(), // MongoDB ObjectId as string
})

export const BookUpdateSchema = BookSchema.partial()

export const BookIdParamSchema = z.object({
  id: z.string().min(1, 'ID is required'),
})

export type BookInput = z.infer<typeof BookSchema>
export type BookUpdateInput = z.infer<typeof BookUpdateSchema>
