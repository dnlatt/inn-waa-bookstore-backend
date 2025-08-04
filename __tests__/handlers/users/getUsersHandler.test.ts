import { baseHandler as getUsersHandler } from '../../../src/functions/users/getUsers'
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

describe('getUsersHandler', () => {
  beforeAll(async () => {
    await prisma.user.createMany({
      data: [
        {
          name: 'User A',
          email: 'usera@example.com',
          password: 'pw1',
          role: 'USER',
        },
        {
          name: 'User B',
          email: 'userb@example.com',
          password: 'pw2',
          role: 'ADMIN',
        },
      ],
    })
  })

  afterAll(async () => {
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should return list of users', async () => {
    const res = await getUsersHandler({ queryStringParameters: {} } as any)
    expect(res.statusCode).toBe(200)
    const body = JSON.parse(res.body)
    expect(body.users.length).toBeGreaterThanOrEqual(2)
    expect(body.users[0]).not.toHaveProperty('password')
  })
})
