import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const handler = async (event: any) => {
  const { id } = event.pathParameters || {}

  try {
    const category = await prisma.category.findUnique({
      where: { id },
    })

    if (!category) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Category not found' }),
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify(category),
    }
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch category' }),
    }
  }
}
