import prisma from '../../testUtils/prismaTestClient'

describe('Book Deletion', () => {
  let bookIdToDelete: string

  beforeAll(async () => {
    await prisma.$connect()

    const book = await prisma.book.create({
      data: {
        title: 'Book To Delete',
        author: 'Author X',
        price: 15,
        stock: 1,
        imageUrl: 'http://example.com/delete.jpg',
        description: 'To be deleted',
      },
    })

    bookIdToDelete = book.id
  })

  afterAll(async () => {
    await prisma.book.deleteMany()
    await prisma.$disconnect()
  })

  it('should delete a book by ID', async () => {
    await prisma.book.delete({
      where: { id: bookIdToDelete },
    })

    const check = await prisma.book.findUnique({
      where: { id: bookIdToDelete },
    })

    expect(check).toBeNull()
  })
})
