import { baseHandler } from '../../../src/functions/users/createUser'
import prisma from '../../../testUtils/prismaTestClient'

jest.mock('@middy/core', () => {
  return (handler: any) => ({
    use: jest.fn().mockReturnThis(),
    handler,
  });
});

jest.mock('../../../src/middlewares/adminAuth', () => ({
  adminAuthMiddleware: () => ({
    before: jest.fn(),
  }),
}))

describe('createUserHandler', () => {
  beforeAll(async () => {
    await prisma.user.deleteMany()
  })

  afterAll(async () => {
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should create a new user successfully', async () => {
    const event = {
      body: JSON.stringify({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'USER',
      }),
    }

    const res = await baseHandler(event as any)
    expect(res.statusCode).toBe(201)

    const body = JSON.parse(res.body)
    expect(body.name).toBe('John Doe')
    expect(body.email).toBe('john@example.com')
    expect(body.role).toBe('USER')
    expect(body).not.toHaveProperty('password')
  })

  it('should return 409 if email already exists', async () => {
    await prisma.user.create({
      data: {
        name: 'Existing User',
        email: 'existing@example.com',
        password: 'hashedpassword',
        role: 'USER',
      },
    })

    const event = {
      body: JSON.stringify({
        name: 'Another User',
        email: 'existing@example.com',
        password: 'password123',
        role: 'USER',
      }),
    }

    const res = await baseHandler(event as any)
    expect(res.statusCode).toBe(409)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('User already exists')
  })

  it('should return 400 if validation fails', async () => {
    const event = {
      body: JSON.stringify({
        name: '',
        email: 'not-an-email',
        password: '123',
      }),
    }

    const res = await baseHandler(event as any)
    expect(res.statusCode).toBe(400)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('Validation failed')
  })
})
