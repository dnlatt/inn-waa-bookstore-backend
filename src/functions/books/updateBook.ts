import { BookIdParamSchema, BookUpdateSchema } from '../../schemas/book.schema'
import { z } from 'zod'
import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const handler = async (event: any) => {
  try {
    const params = event.pathParameters || {}
    const { id } = BookIdParamSchema.parse(params)

    const body = JSON.parse(event.body || '{}')
    const validated = BookUpdateSchema.parse(body)

    const updatedBook = await prisma.book.update({
      where: { id },
      data: validated,
    })

    return {
      statusCode: 200,
      body: JSON.stringify(updatedBook),
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Validation failed', details: err }),
      }
    }

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to update book' }),
    }
  }
}

export const baseHandler = middy(handler).use(adminAuthMiddleware())
