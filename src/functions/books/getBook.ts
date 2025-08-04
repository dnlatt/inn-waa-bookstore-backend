import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { BookIdParamSchema } from '../../schemas/book.schema'

const prisma = new PrismaClient()

export const handler = async (event: any) => {
  try {
    const params = event.pathParameters || {}
    const { id } = BookIdParamSchema.parse(params)

    const book = await prisma.book.findUnique({
      where: { id },
      include: { category: true },
    })

    if (!book) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Book not found' }),
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify(book),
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
      body: JSON.stringify({ error: 'Failed to fetch book' }),
    }
  }
}
