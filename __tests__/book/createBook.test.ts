import prisma from '../../testUtils/prismaTestClient'

describe('Book Creation', () => {
  beforeAll(async () => {
    await prisma.$connect()
  })

  afterAll(async () => {
    await prisma.book.deleteMany() // Clean test db
    await prisma.$disconnect()
  })

  it('should create a new book', async () => {
    const newBook = await prisma.book.create({
      data: {
        title: 'Test Book',
        author: 'Test Author',
        price: 10,
        stock: 5,
        imageUrl: 'http://example.com/book.jpg',
        description: 'Unit test book',
      },
    })

    expect(newBook).toHaveProperty('id')
    expect(newBook.title).toBe('Test Book')
    expect(newBook.stock).toBe(5)
  })
})
