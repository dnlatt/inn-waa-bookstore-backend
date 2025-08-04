import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { APIGatewayProxyEventWithUser, AuthUser } from '../../types/eventWithUser'
import { APIGatewayProxyResult } from 'aws-lambda'
import { z } from 'zod'
import { OrderSchema } from '../../schemas/order.schema'
import { userAuthMiddleware } from '../../middlewares/userAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEventWithUser
): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || '{}')
    const parsed = OrderSchema.parse(body)

    const userIdFromToken = event.user?.userId
    if (!userIdFromToken) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Unauthorized: Missing user information' }),
      }
    }

    if (parsed.userId && parsed.userId !== userIdFromToken) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Unauthorized: userId mismatch' }),
      }
    }

    const bookIds = parsed.items.map(item => item.bookId)
    const books = await prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    })

    if (books.length !== bookIds.length) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'One or more books not found' }),
      }
    }

    const createdOrder = await prisma.order.create({
      data: {
        userId: userIdFromToken,
        totalPrice: parsed.totalPrice,
        status: parsed.status ?? 'pending',
        items: {
          create: parsed.items.map(item => ({
            bookId: item.bookId,
            title: item.title,
            price: item.price,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: true,
      },
    })

    return {
      statusCode: 201,
      body: JSON.stringify(createdOrder),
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

export const handler = middy(baseHandler).use(userAuthMiddleware())
