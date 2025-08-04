import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const handler = async () => {
  try {
    const books = await prisma.book.findMany({
      include: { category: true },
    })

    return {
      statusCode: 200,
      body: JSON.stringify(books),
    }
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch books' }),
    }
  }
}
