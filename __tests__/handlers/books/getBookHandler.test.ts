import { handler as getBookHandler } from '../../../src/functions/books/getBook'
import prisma from '../../../testUtils/prismaTestClient'

describe('Lambda Handler - Get Book', () => {
  let createdId: string

  beforeAll(async () => {
    const book = await prisma.book.create({
      data: {
        title: 'Get Book',
        author: 'Test Fetch',
        price: 40,
        stock: 2,
        description: 'To test fetch',
        imageUrl: 'https://example.com/get.jpg',
      },
    })
    createdId = book.id
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should fetch a book and return 200', async () => {
    const mockEvent = {
      pathParameters: {
        id: createdId,
      },
    }

    const res = await getBookHandler(mockEvent as any)

    const parsed = JSON.parse(res.body)

    expect(res.statusCode).toBe(200)
    expect(parsed.id).toBe(createdId)
    expect(parsed.title).toBe('Get Book')
  })

  it('should return 404 for non-existent book', async () => {
    const fakeId = '64d93ad8942b738d6c765555'

    const res = await getBookHandler({
      pathParameters: { id: fakeId },
    } as any)

    expect(res.statusCode).toBe(404)
  })

  it('should return 400 if id is missing', async () => {
    const res = await getBookHandler({
      pathParameters: {},
    } as any)

    expect(res.statusCode).toBe(400)
    const parsed = JSON.parse(res.body)
    expect(parsed.error).toBe('Validation failed')
  })
})
