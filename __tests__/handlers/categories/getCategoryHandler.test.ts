import { handler as getCategoryHandler } from '../../../src/functions/categories/getCategory'
import prisma from '../../../testUtils/prismaTestClient'

describe('Lambda - Get Category', () => {
  let categoryId: string

  beforeAll(async () => {
    const cat = await prisma.category.create({ data: { name: 'Non-Fiction' } })
    categoryId = cat.id
  })

  afterAll(async () => {
    await prisma.category.deleteMany()
    await prisma.$disconnect()
  })

  it('should fetch a category and return 200', async () => {
    const res = await getCategoryHandler({
      pathParameters: { id: categoryId },
    } as any)

    const data = JSON.parse(res.body)
    expect(res.statusCode).toBe(200)
    expect(data.id).toBe(categoryId)
  })

  it('should return 404 if category not found', async () => {
    const res = await getCategoryHandler({
      pathParameters: { id: '000000000000000000000000' },
    } as any)

    expect(res.statusCode).toBe(404)
  })
})
