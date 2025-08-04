import { baseHandler as deleteOrderHandler } from '../../../src/functions/orders/deleteOrder'
import { baseHandler as createOrderHandler } from '../../../src/functions/orders/createOrder'
import prisma from '../../../testUtils/prismaTestClient'

jest.mock('@middy/core', () => {
  return (handler: any) => {
    handler.use = () => handler
    return handler
  }
})

describe('deleteOrderHandler', () => {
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
        id: '688d6ed5b67fcae7751d9e43', // fixed ID matching authMiddleware mock
        name: 'Order Tester',
        email: 'ordertester@example.com',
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

    const createEvent = {
      body: JSON.stringify({
        items: [
          { bookId: book1Id, title: 'Test Book 1', price: 10, quantity: 2 },
          { bookId: book2Id, title: 'Test Book 2', price: 20, quantity: 1 },
        ],
        totalPrice: 40,
        status: 'pending',
      }),
      user: {
        userId,
        role: 'USER',
        email: 'ordertester@example.com',
      },
    } as any

    const createRes = await createOrderHandler(createEvent)
    if (createRes.statusCode !== 201) {
      throw new Error(
        `Order creation failed: ${createRes.statusCode} - ${createRes.body}`
      )
    }
    const body = JSON.parse(createRes.body)
    orderId = body.id
  })

  afterAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should delete an order successfully', async () => {
    const deleteEvent = {
      pathParameters: { id: orderId },
      user: { id: userId, role: 'ADMIN' },
    } as any

    const res = await deleteOrderHandler(deleteEvent)
    expect(res.statusCode).toBe(204)

    const deleted = await prisma.order.findUnique({ where: { id: orderId } })
    expect(deleted).toBeNull()
  })

  it('should return 404 if order not found', async () => {
    const fakeId = '000000000000000000000000'
    const event = {
      pathParameters: { id: fakeId },
      user: { id: userId, role: 'ADMIN' },
    } as any
    const res = await deleteOrderHandler(event)
    expect(res.statusCode).toBe(404)
    expect(JSON.parse(res.body)).toEqual({ error: 'Order not found' })
  })

  it('should return 400 if id is missing', async () => {
    const event = {
      pathParameters: {},
      user: { id: userId, role: 'ADMIN' },
    } as any
    const res = await deleteOrderHandler(event)
    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body)).toEqual({ error: 'Missing or invalid order ID' })
  })
})
