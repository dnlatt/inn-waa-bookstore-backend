import { baseHandler as deleteUserHandler } from '../../../src/functions/users/deleteUser'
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

describe('deleteUserHandler', () => {
  let userId: string

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Delete Me',
        email: 'delete@example.com',
        password: 'hashedpw',
        role: 'USER',
      },
    })
    userId = user.id
  })

  afterAll(async () => {
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should delete a user', async () => {
    const event = { pathParameters: { id: userId } }
    const res = await deleteUserHandler(event as any)
    expect(res.statusCode).toBe(204)
  })

  it('should return 500 if user not found', async () => {
    const event = { pathParameters: { id: 'nonexistent-id' } }
    const res = await deleteUserHandler(event as any)
    expect(res.statusCode).toBe(500)
  })

  it('should return 400 if id is missing', async () => {
    const res = await deleteUserHandler({ pathParameters: {} } as any)
    expect(res.statusCode).toBe(400)
  })
})