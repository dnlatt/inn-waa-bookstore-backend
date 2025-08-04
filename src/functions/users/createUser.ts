import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import middy from '@middy/core'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'

import { UserSchema } from '../../schemas/user.schema'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'

const prisma = new PrismaClient()

export const baseHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || '{}')
    const parsed = UserSchema.parse(body)

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: parsed.email },
    })

    if (existing) {
      return {
        statusCode: 409,
        body: JSON.stringify({ error: 'User already exists' }),
      }
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(parsed.password, 10)

    const user = await prisma.user.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        password: hashedPassword,
        role: parsed.role ?? 'USER',
      },
    })

    // Never return the password
    const { password, ...rest } = user

    return {
      statusCode: 201,
      body: JSON.stringify(rest),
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

export const handler = middy(baseHandler).use(adminAuthMiddleware())
