import { handler as loginHandler } from '../../../src/functions/auth/login'
import prisma from '../../../testUtils/prismaTestClient'
import bcrypt from 'bcryptjs'

describe('Lambda Handler - User Login', () => {
  const testEmail = 'testuser@example.com'
  const testPassword = 'password123'

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash(testPassword, 10)

    await prisma.user.create({
      data: {
        name: 'Test User',
        email: testEmail,
        password: hashedPassword,
        role: 'USER',
      },
    })
  })

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } })
    await prisma.$disconnect()
  })

  it('should login successfully and return JWT token', async () => {
    const event = {
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    }

    const res = await loginHandler(event as any)
    const data = JSON.parse(res.body)

    expect(res.statusCode).toBe(200)
    expect(data).toHaveProperty('token')
    expect(data).toHaveProperty('user')
    expect(data.user.email).toBe(testEmail)
    expect(data.user).not.toHaveProperty('password')
  })

  it('should return 401 for invalid password', async () => {
    const event = {
      body: JSON.stringify({
        email: testEmail,
        password: 'wrongpassword',
      }),
    }

    const res = await loginHandler(event as any)
    const data = JSON.parse(res.body)

    expect(res.statusCode).toBe(401)
    expect(data).toHaveProperty('error', 'Invalid email or password')
  })

  it('should return 401 for non-existent user', async () => {
    const event = {
      body: JSON.stringify({
        email: 'nouser@example.com',
        password: 'anyPassword',
      }),
    }

    const res = await loginHandler(event as any)
    const data = JSON.parse(res.body)

    expect(res.statusCode).toBe(401)
    expect(data).toHaveProperty('error', 'Invalid email or password')
  })

  it('should return 400 for invalid input', async () => {
    const event = {
      body: JSON.stringify({
        email: 'invalid-email',
        password: 'short',
      }),
    }

    const res = await loginHandler(event as any)
    const data = JSON.parse(res.body)

    expect(res.statusCode).toBe(400)
    expect(data).toHaveProperty('error', 'Validation failed')
  })
})
