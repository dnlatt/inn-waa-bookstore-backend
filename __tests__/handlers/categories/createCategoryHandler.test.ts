import { baseHandler } from '../../../src/functions/categories/createCategory'
import prisma from '../../../testUtils/prismaTestClient'

jest.mock('@middy/core', () => {
  return (handler: any) => ({
    use: jest.fn().mockReturnThis(),
    handler,
  })
})

jest.mock('../../../src/middlewares/adminAuth', () => ({
  adminAuthMiddleware: () => ({
    before: jest.fn(),
  }),
}))

describe('createCategoryHandler', () => {
  beforeAll(async () => {
    await prisma.category.deleteMany()
  })

  afterAll(async () => {
    await prisma.category.deleteMany()
    await prisma.$disconnect()
  })

  it('should create a new category successfully', async () => {
    const event = {
      body: JSON.stringify({
        name: 'Science',
      }),
    }

    const res = await baseHandler(event as any)
    expect(res.statusCode).toBe(201)

    const body = JSON.parse(res.body)
    expect(body.name).toBe('Science')
    expect(body.id).toBeDefined()
  })

  it('should return 400 if validation fails', async () => {
    const invalidEvent = {
      body: JSON.stringify({
        name: '', // Invalid: too short
      }),
    }

    const res = await baseHandler(invalidEvent as any)
    expect(res.statusCode).toBe(400)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('Validation failed')
  })
})
