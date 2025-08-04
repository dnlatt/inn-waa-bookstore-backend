import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const id = event.pathParameters?.id

    if (!id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Missing book ID in path.' }),
      }
    }

    const existing = await prisma.book.findUnique({
      where: { id },
    })

    if (!existing) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: 'Book not found.' }),
      }
    }

    await prisma.book.delete({
      where: { id },
    })

    return {
      statusCode: 204,
      body: '',
    }
  } catch (error) {
    console.error('Delete error:', error)
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Internal server error' }),
    }
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
