import { baseHandler as deleteCategoryHandler } from '../../../src/functions/categories/deleteCategory'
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

describe('Lambda - Delete Category', () => {
  let categoryId: string

  beforeAll(async () => {
    await prisma.category.deleteMany()

    const category = await prisma.category.create({
      data: {
        name: 'Test Category',
      },
    })

    categoryId = category.id
  })

  afterAll(async () => {
    await prisma.category.deleteMany()
    await prisma.$disconnect()
  })

  it('should delete a category and return 204', async () => {
    const event = { pathParameters: { id: categoryId } }
    const res = await deleteCategoryHandler(event as any)

    expect(res.statusCode).toBe(204)
    expect(res.body).toBe('')

    const deleted = await prisma.category.findUnique({ where: { id: categoryId } })
    expect(deleted).toBeNull()
  })

  it('should return 404 if category not found', async () => {
    const res = await deleteCategoryHandler({
      pathParameters: { id: '000000000000000000000000' },
    } as any)

    expect(res.statusCode).toBe(404)
    expect(JSON.parse(res.body)).toEqual({ error: 'Category not found' })
  })

  it('should return 400 if id is missing', async () => {
    const res = await deleteCategoryHandler({ pathParameters: {} } as any)

    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body)).toEqual({ error: 'Missing category id' })
  })
})
