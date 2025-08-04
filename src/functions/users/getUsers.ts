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

  const [users, total] = await Promise.all([
    prisma.user.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.user.count(),
  ])

  const safeUsers = users.map(({ password, ...rest }) => rest)

  return {
    statusCode: 200,
    body: JSON.stringify({
      total,
      page,
      limit,
      users: safeUsers,
    }),
  }
}

export const handler = middy(baseHandler).use(adminAuthMiddleware())
