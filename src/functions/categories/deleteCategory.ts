import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const { id } = event.pathParameters || {}

  if (!id) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing category id' }),
    }
  }

  try {
    const existing = await prisma.category.findUnique({ where: { id } })

    if (!existing) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Category not found' }),
      }
    }

    await prisma.category.delete({ where: { id } })

    return {
      statusCode: 204,
      body: '',
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to delete category' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
