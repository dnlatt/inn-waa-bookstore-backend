import { APIGatewayProxyResult } from 'aws-lambda'
import middy from '@middy/core'
import { PrismaClient } from '@prisma/client'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'
import { APIGatewayProxyEventWithUser } from '../../types/eventWithUser'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEventWithUser
): Promise<APIGatewayProxyResult> => {
  const { id } = event.pathParameters || {}

  if (!id) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing order id' }),
    }
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    })

    if (!order) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Order not found' }),
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify(order),
    }
  } catch (err) {
    console.error('Get order error:', err)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to get order' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
