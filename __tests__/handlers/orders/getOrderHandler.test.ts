import { baseHandler as getOrderHandler } from '../../../src/functions/orders/getOrder'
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

describe('getOrderHandler', () => {
  let userId: string
  let book1Id: string
  let orderId: string

  beforeAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()

    const user = await prisma.user.create({
      data: {
        name: 'Order Fetcher',
        email: 'orderfetcher@example.com',
        password: 'hashedpw',
        role: 'USER',
      },
    })
    userId = user.id

    const book1 = await prisma.book.create({
      data: {
        title: 'Fetch Book',
        author: 'Author 1',
        price: 15,
        stock: 10,
      },
    })
    book1Id = book1.id

    const order = await prisma.order.create({
      data: {
        userId,
        totalPrice: 30,
        status: 'pending',
        items: {
          create: [
            { bookId: book1Id, title: 'Fetch Book', price: 15, quantity: 2 },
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

  it('should return the order by id', async () => {
    const event = { pathParameters: { id: orderId } }
    const res = await getOrderHandler(event as any)
    expect(res.statusCode).toBe(200)

    const body = JSON.parse(res.body)
    expect(body).toHaveProperty('id', orderId)
    expect(body).toHaveProperty('userId', userId)
    expect(body).toHaveProperty('totalPrice', 30)
    expect(body).toHaveProperty('status', 'pending')
    expect(Array.isArray(body.items)).toBe(true)
    expect(body.items.length).toBe(1)
    expect(body.items[0]).toHaveProperty('bookId', book1Id)
    expect(body.items[0]).toHaveProperty('quantity', 2)
  })

  it('should return 404 if order not found', async () => {
    const event = { pathParameters: { id: '000000000000000000000000' } }
    const res = await getOrderHandler(event as any)
    expect(res.statusCode).toBe(404)
    const body = JSON.parse(res.body)
    expect(body.error).toBe('Order not found')
  })

  it('should return 400 if id is missing', async () => {
    const res = await getOrderHandler({ pathParameters: {} } as any)
    expect(res.statusCode).toBe(400)
    const body = JSON.parse(res.body)
    expect(body.error).toBe('Missing order id')
  })
})
