import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const handler = async () => {
  try {
    const categories = await prisma.category.findMany()
    return {
      statusCode: 200,
      body: JSON.stringify(categories),
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch categories' }),
    }
  }
}
