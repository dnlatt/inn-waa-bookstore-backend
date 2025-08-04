import { baseHandler as deleteBookHandler } from '../../../src/functions/books/deleteBook'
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

describe('deleteBookHandler', () => {
  let bookId: string

  beforeAll(async () => {
    const book = await prisma.book.create({
      data: {
        title: 'Lambda Book',
        author: 'Lambda Author',
        price: 30,
        stock: 10,
        imageUrl: 'https://example.com/book.jpg',
        description: 'A book created via handler test',
      },
    })
    bookId = book.id
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should delete a book', async () => {
    const event = { pathParameters: { id: bookId } }
    const res = await deleteBookHandler(event as any)
    expect(res.statusCode).toBe(204)
  })

  it('should return 404 if book not found', async () => {
    const event = { pathParameters: { id: '000000000000000000000000' } }
    const res = await deleteBookHandler(event as any)
    expect(res.statusCode).toBe(404)
  })

  it('should return 400 if id is missing', async () => {
    const res = await deleteBookHandler({ pathParameters: {} } as any)
    expect(res.statusCode).toBe(400)
  })
})
