import { MiddlewareObj } from '@middy/core'
import jwt from 'jsonwebtoken'
import { APIGatewayProxyResult } from 'aws-lambda'
import { APIGatewayProxyEventWithUser, AuthUser } from '../types/eventWithUser'

export const adminAuthMiddleware = (): MiddlewareObj<APIGatewayProxyEventWithUser, APIGatewayProxyResult> => ({
  before: async (request) => {
    const headers = request.event.headers || {}
    const authHeader = headers.Authorization || headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Missing or invalid token' }),
      }
    }

    const token = authHeader.split(' ')[1]

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser

      if (decoded.role !== 'ADMIN') {
        return {
          statusCode: 403,
          body: JSON.stringify({ error: 'Access denied: Admins only' }),
        }
      }

      request.event.user = decoded
    } catch {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: 'Invalid token' }),
      }
    }
  },
})
