import { APIGatewayProxyResult } from 'aws-lambda'
import middy from '@middy/core'
import { PrismaClient } from '@prisma/client'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'
import { APIGatewayProxyEventWithUser } from '../../types/eventWithUser'

const prisma = new PrismaClient()

export const baseHandler = async (event: APIGatewayProxyEventWithUser): Promise<APIGatewayProxyResult> => {
  const queryParams = event.queryStringParameters || {}
  const page = parseInt(queryParams.page || '1', 10)
  const limit = parseInt(queryParams.limit || '10', 10)
  const skip = (page - 1) * limit

  try {
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          items: true, // Only include raw orderItem fields (title, price, quantity, bookId)
        },
      }),
      prisma.order.count(),
    ])

    return {
      statusCode: 200,
      body: JSON.stringify({
        total,
        page,
        limit,
        orders,
      }),
    }
  } catch (err) {
    console.error('Get orders error:', err)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch orders' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
