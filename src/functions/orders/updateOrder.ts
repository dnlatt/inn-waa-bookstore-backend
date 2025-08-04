import { z } from 'zod'
import { PrismaClient } from '@prisma/client'
import middy from '@middy/core'
import { adminAuthMiddleware } from '../../middlewares/adminAuth'
import { OrderIdParamSchema, OrderUpdateSchema } from '../../schemas/order.schema'

const prisma = new PrismaClient()

export const handler = async (event: any) => {
  try {
    const params = event.pathParameters || {}
    const { id } = OrderIdParamSchema.parse(params)

    const body = JSON.parse(event.body || '{}')
    const validated = OrderUpdateSchema.parse(body)

    const dataToUpdate: any = {}
    if (validated.userId !== undefined) dataToUpdate.userId = validated.userId
    if (validated.totalPrice !== undefined) dataToUpdate.totalPrice = validated.totalPrice
    if (validated.status !== undefined) dataToUpdate.status = validated.status

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: dataToUpdate,
    })

    if (validated.items) {
      await prisma.orderItem.deleteMany({ where: { orderId: id } })

      await prisma.orderItem.createMany({
        data: validated.items.map((item) => ({
          ...item,
          orderId: id,
        })),
      })
    }

    const fullOrder = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    })

    return {
      statusCode: 200,
      body: JSON.stringify(fullOrder),
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Validation failed', details: err }),
      }
    }

    console.error('Unexpected error:', err)

    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to update order' }),
    }
  }
}

export const baseHandler = middy(handler).use(adminAuthMiddleware())
