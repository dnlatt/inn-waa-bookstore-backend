import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'

import { BookSchema } from '../../schemas/book.schema'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || '{}')
    const validated = BookSchema.parse(body)

    const newBook = await prisma.book.create({
      data: validated,
    })

    return {
      statusCode: 201,
      body: JSON.stringify(newBook),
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
      body: JSON.stringify({ error: 'Failed to create book' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
