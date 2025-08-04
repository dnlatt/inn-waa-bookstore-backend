import { PrismaClient } from '@prisma/client'
import { z, ZodError } from 'zod'
import bcrypt from 'bcryptjs'
import middy from '@middy/core'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'
import { UserSchema } from '../../schemas/user.schema'

const prisma = new PrismaClient()

export const baseHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { id } = event.pathParameters || {}

  if (!id) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: 'Validation failed',
        details: ['Missing user id'],
      }),
    }
  }

  try {
    const body = JSON.parse(event.body || '{}')
    const parsed = UserSchema.parse(body)

    if (parsed.password) {
      parsed.password = await bcrypt.hash(parsed.password, 10)
    }

    const user = await prisma.user.update({
      where: { id },
      data: parsed,
    })

    const { password, ...rest } = user

    return {
      statusCode: 200,
      body: JSON.stringify(rest),
    }
  } catch (err: any) {

    if (err instanceof ZodError) {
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
      body: JSON.stringify({ error: 'Failed to update user' }),
    }
  }
}


export const handler = middy(baseHandler).use(adminAuthMiddleware())
