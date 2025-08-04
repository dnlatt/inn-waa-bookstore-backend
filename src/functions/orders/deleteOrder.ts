import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  
  const id = event.pathParameters?.id

  if (!id || typeof id !== 'string') {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Missing or invalid order ID' }),
    }
  }

  try {
    const existingOrder = await prisma.order.findUnique({
      where: { id },
    })

    if (!existingOrder) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Order not found' }),
      }
    }

    await prisma.orderItem.deleteMany({ where: { orderId: id } })
    await prisma.order.delete({ where: { id } })

    return { statusCode: 204, body: '' }
  } catch (error) {
    console.error('Failed to delete order:', error)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to delete order' }),
    }
  }
}

// Real Lambda export
export const handler = middy(baseHandler).use(adminAuthMiddleware())
