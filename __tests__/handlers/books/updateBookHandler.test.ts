import { handler as updateBookHandler } from '../../../src/functions/books/updateBook'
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

describe('updateBookHandler', () => {
  let bookId: string

  beforeAll(async () => {
    const created = await prisma.book.create({
      data: {
        title: 'Before Update',
        author: 'Original Author',
        price: 10,
        stock: 5,
        imageUrl: '',
        description: '',
      },
    })
    bookId = created.id
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should update book successfully', async () => {
    const mockEvent = {
      pathParameters: { id: bookId },
      body: JSON.stringify({
        title: 'After Update',
        author: 'Updated Author',
        price: 20,
        stock: 10,
        imageUrl: 'https://example.com/updated.jpg',
        description: 'Updated book info',
      }),
    }

    const result = await updateBookHandler(mockEvent as any)
    expect(result.statusCode).toBe(200)

    const body = JSON.parse(result.body)
    expect(body.title).toBe('After Update')
    expect(body.author).toBe('Updated Author')
    expect(body.price).toBe(20)
    expect(body.stock).toBe(10)
    expect(body.imageUrl).toBe('https://example.com/updated.jpg')
    expect(body.description).toBe('Updated book info')
  })

  it('should return 400 if id is missing', async () => {
    const mockEvent = {
      pathParameters: {},
      body: JSON.stringify({
        title: 'No ID',
        author: 'X',
        price: 10,
        stock: 1,
      }),
    }

    const result = await updateBookHandler(mockEvent as any)
    const parsed = JSON.parse(result.body)

    expect(result.statusCode).toBe(400)
    expect(parsed.error).toBe('Validation failed')
  })

  it('should return 400 for invalid inputs', async () => {
    const mockEvent = {
      pathParameters: { id: bookId },
      body: JSON.stringify({
        title: '', // invalid
        author: 'Author',
        price: -10, // invalid
        stock: -1, // invalid
      }),
    }

    const result = await updateBookHandler(mockEvent as any)
    const parsed = JSON.parse(result.body)

    expect(result.statusCode).toBe(400)
    expect(parsed.error).toBe('Validation failed')
  })
})
