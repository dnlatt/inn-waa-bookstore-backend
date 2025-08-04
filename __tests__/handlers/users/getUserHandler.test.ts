import { baseHandler } from '../../../src/functions/users/getUser'
import { PrismaClient } from '@prisma/client'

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

describe('getUserHandler', () => {
  let createdUserId: string

  beforeAll(async () => {
    const created = await prisma.user.create({
      data: {
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'hashedpassword',
        role: 'USER',
      },
    })

    createdUserId = created.id
  })

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: 'testuser@example.com' },
    })

    await prisma.$disconnect()
  })

  it('should return user details', async () => {
    const event = {
      pathParameters: { id: createdUserId },
    }

    const res = await baseHandler(event as any)
    const parsed = JSON.parse(res.body)

    expect(res.statusCode).toBe(200)
    expect(parsed.id).toBe(createdUserId)
    expect(parsed).toHaveProperty('name')
    expect(parsed).not.toHaveProperty('password')
  })

  it('should return 500 if user not found', async () => {
    const fakeId = 'nonexistent-user-id'

    const res = await baseHandler({
      pathParameters: { id: fakeId },
    } as any)

    expect(res.statusCode).toBe(500)
    const body = JSON.parse(res.body)
    expect(body.error).toBe('Failed to fetch user')
  })

  it('should return 400 if id is missing', async () => {
    const res = await baseHandler({} as any)

    expect(res.statusCode).toBe(400)
    const body = JSON.parse(res.body)
    expect(body.error).toBe('Missing user id')
  })
})
