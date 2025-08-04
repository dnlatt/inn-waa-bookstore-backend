import { baseHandler } from '../../../src/functions/users/updateUser'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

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



const prisma = new PrismaClient()

describe('updateUserHandler', () => {
  let createdUserId: string

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('oldpassword123', 10)

    const createdUser = await prisma.user.create({
      data: {
        name: 'Old Name',
        email: 'olduser@example.com',
        password: hashedPassword,
        role: 'USER',
      },
    })

    createdUserId = createdUser.id
  })

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['olduser@example.com', 'updateduser@example.com'],
        },
      },
    })

    await prisma.$disconnect()
  })

  it('should update user successfully', async () => {
    const event = {
      pathParameters: { id: createdUserId },
      body: JSON.stringify({
        name: 'Updated Name',
        email: 'updateduser@example.com',
        password: 'newpassword123',
        role: 'USER',
      }),
    }

    const result = await baseHandler(event as any)
    expect(result.statusCode).toBe(200)

    const body = JSON.parse(result.body)
    expect(body.name).toBe('Updated Name')
    expect(body.email).toBe('updateduser@example.com')
    expect(body.role).toBe('USER')
    expect(body).not.toHaveProperty('password')
  })
})
