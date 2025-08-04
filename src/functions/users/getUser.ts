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
    const user = await prisma.user.findUnique({
      where: { id },
    })

    if (!user) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'User not found' }),
      }
    }

    const { password, ...safeUser } = user

    return {
      statusCode: 200,
      body: JSON.stringify(safeUser),
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch user' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
