import { baseHandler as getOrdersHandler } from '../../../src/functions/orders/getOrders'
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

describe('getOrdersHandler', () => {
  let userId: string
  let book1Id: string
  let book2Id: string
  let orderId: string

  beforeAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()

    const user = await prisma.user.create({
      data: {
        name: 'Order Viewer',
        email: 'orderviewer@example.com',
        password: 'hashedpw',
        role: 'USER',
      },
    })
    userId = user.id

    const book1 = await prisma.book.create({
      data: {
        title: 'Test Book 1',
        author: 'Author 1',
        price: 10,
        stock: 5,
      },
    })
    book1Id = book1.id

    const book2 = await prisma.book.create({
      data: {
        title: 'Test Book 2',
        author: 'Author 2',
        price: 20,
        stock: 3,
      },
    })
    book2Id = book2.id

    const order = await prisma.order.create({
      data: {
        userId,
        totalPrice: 40,
        status: 'pending',
        items: {
          create: [
            { bookId: book1Id, title: 'Test Book 1', price: 10, quantity: 2 },
            { bookId: book2Id, title: 'Test Book 2', price: 20, quantity: 1 },
          ],
        },
      },
      include: { items: true },
    })
    orderId = order.id
  })

  afterAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should return list of orders', async () => {
    const res = await getOrdersHandler({ queryStringParameters: {} } as any)
    expect(res.statusCode).toBe(200)

    const body = JSON.parse(res.body)
    expect(body.orders.length).toBeGreaterThanOrEqual(1)

    const order = body.orders[0]
    expect(order).toHaveProperty('id')
    expect(order).toHaveProperty('userId')
    expect(order).toHaveProperty('totalPrice')
    expect(order).toHaveProperty('status')
    expect(order).toHaveProperty('items')
    expect(Array.isArray(order.items)).toBe(true)
    expect(order.items.length).toBeGreaterThanOrEqual(1)
  })
})
