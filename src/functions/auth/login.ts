import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { LoginSchema } from '../../schemas/user.schema'

const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here'
const JWT_EXPIRES_IN = '6h'

export const handler = async (event: any) => {
  try {
    const body = JSON.parse(event.body || '{}')

    // Validate user input
    const data = LoginSchema.parse(body)

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email: data.email } })

    if (!user) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: 'Invalid email or password' }),
      }
    }

    // Check password
    const isValidPassword = await bcrypt.compare(data.password, user.password)
    if (!isValidPassword) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: 'Invalid email or password' }),
      }
    }

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    // Return token + user info (without password)
    const { password, ...userSafe } = user

    return {
      statusCode: 200,
      body: JSON.stringify({
        token,
        user: userSafe,
      }),
    }
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Validation failed', details: err.errors }),
      }
    }
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Login failed' }),
    }
  }
}
