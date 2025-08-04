import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'

import { CategorySchema } from '../../schemas/category.schema'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || '{}')
    const parsed = CategorySchema.parse(body)

    const newCategory = await prisma.category.create({
      data: {
        name: parsed.name,
      },
    })

    return {
      statusCode: 201,
      body: JSON.stringify(newCategory),
    }
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Validation failed',
          details: err,
        }),
      }
    }

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
