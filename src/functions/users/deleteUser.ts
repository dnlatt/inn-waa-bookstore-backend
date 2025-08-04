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
      body: JSON.stringify({ error: 'Missing user id' }),
    }
  }

  try {
    const existing = await prisma.user.findUnique({ where: { id } })

    if (!existing) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'User not found' }),
      }
    }

    await prisma.user.delete({ where: { id } })

    return {
      statusCode: 204,
      body: '',
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to delete user' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
