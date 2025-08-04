import { handler as updateCategoryHandler } from '../../../src/functions/categories/updateCategory'
import { PrismaClient } from '@prisma/client'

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

const prisma = new PrismaClient()

describe('updateCategoryHandler', () => {
  let categoryId: string

  beforeAll(async () => {
    const created = await prisma.category.create({
      data: {
        name: 'Initial Category',
      },
    })
    categoryId = created.id
  })

  afterAll(async () => {
    await prisma.category.deleteMany()
    await prisma.$disconnect()
  })

  it('should update category name successfully', async () => {
    const mockEvent = {
      pathParameters: { id: categoryId },
      body: JSON.stringify({ name: 'Updated Category' }),
    }

    const result = await updateCategoryHandler(mockEvent as any)
    expect(result.statusCode).toBe(200)

    const body = JSON.parse(result.body)
    expect(body.name).toBe('Updated Category')
  })

  it('should return 400 if id is missing', async () => {
    const mockEvent = {
      pathParameters: {},
      body: JSON.stringify({ name: 'No ID Category' }),
    }

    const result = await updateCategoryHandler(mockEvent as any)
    const body = JSON.parse(result.body)

    expect(result.statusCode).toBe(400)
    expect(body.error).toBe('Validation failed')
  })

  it('should return 400 if name is invalid', async () => {
    const mockEvent = {
      pathParameters: { id: categoryId },
      body: JSON.stringify({ name: '' }), // invalid: empty string
    }

    const result = await updateCategoryHandler(mockEvent as any)
    const body = JSON.parse(result.body)

    expect(result.statusCode).toBe(400)
    expect(body.error).toBe('Validation failed')
  })
})
