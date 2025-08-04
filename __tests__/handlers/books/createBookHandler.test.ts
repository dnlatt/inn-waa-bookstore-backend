import { baseHandler } from '../../../src/functions/books/createBook'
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

describe('createBookHandler', () => {
  beforeAll(async () => {
    await prisma.book.deleteMany()
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should create a new book successfully', async () => {
    const event = {
      body: JSON.stringify({
        title: 'Lambda Book',
        author: 'Lambda Author',
        price: 30,
        stock: 10,
        imageUrl: 'https://example.com/book.jpg',
        description: 'A book created via handler test',
      }),
    }

    const res = await baseHandler(event as any)
    expect(res.statusCode).toBe(201)

    const body = JSON.parse(res.body)
    expect(body.title).toBe('Lambda Book')
    expect(body.author).toBe('Lambda Author')
    expect(body.price).toBe(30)
    expect(body.stock).toBe(10)
  })

  it('should return 400 if validation fails', async () => {
    const invalidEvent = {
      body: JSON.stringify({
        title: '',
        author: '',
        price: -5,
        stock: -1,
      }),
    }

    const res = await baseHandler(invalidEvent as any)
    expect(res.statusCode).toBe(400)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('Validation failed')
  })
})
