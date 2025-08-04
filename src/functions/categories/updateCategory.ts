import { z } from 'zod'
import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'
import { CategoryIdParamSchema, CategorySchema } from '../../schemas/category.schema'

const prisma = new PrismaClient()

export const handler = async (event: any) => {
  try {
    const params = event.pathParameters || {}
    const { id } = CategoryIdParamSchema.parse(params)

    const body = JSON.parse(event.body || '{}')
    const validated = CategorySchema.parse(body)

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: validated,
    })

    return {
      statusCode: 200,
      body: JSON.stringify(updatedCategory),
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
      body: JSON.stringify({ error: 'Failed to update category' }),
    }
  }
}

export const baseHandler = middy(handler).use(adminAuthMiddleware())
