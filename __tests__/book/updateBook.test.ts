import prisma from '../../testUtils/prismaTestClient'

describe('Book Update', () => {
  let createdBookId: string

  beforeAll(async () => {
    await prisma.$connect()

    const newBook = await prisma.book.create({
      data: {
        title: 'Original Title',
        author: 'Author A',
        price: 20,
        stock: 3,
        imageUrl: 'http://example.com/original.jpg',
        description: 'Original description',
      },
    })

    createdBookId = newBook.id
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should update book title and price', async () => {
    const updated = await prisma.book.update({
      where: { id: createdBookId },
      data: {
        title: 'Updated Title',
        price: 25,
      },
    })

    expect(updated.title).toBe('Updated Title')
    expect(updated.price).toBe(25)
  })
})
