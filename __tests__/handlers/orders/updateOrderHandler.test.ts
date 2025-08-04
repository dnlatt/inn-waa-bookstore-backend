import { handler as updateOrderHandler } from '../../../src/functions/orders/updateOrder'
import { baseHandler as createOrderHandler } from '../../../src/functions/orders/createOrder'
import prisma from '../../../testUtils/prismaTestClient'

jest.mock('@middy/core', () => {
  return (handler: any) => ({
    use: jest.fn().mockReturnThis(),
    handler,
  })
})


describe('updateOrderHandler', () => {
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
      user: { userId, role: 'USER' }, 
      headers: {},
      httpMethod: 'POST',
      path: '/orders',
      queryStringParameters: null,
    }

    const createRes = await createOrderHandler(createEvent as any)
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

  it('should update order status successfully', async () => {
    // Basic check for orderId presence
    expect(orderId).toBeDefined()

    const updateEvent = {
      pathParameters: { id: orderId },
      body: JSON.stringify({
        status: 'shipped',
      }),
      headers: {},
      httpMethod: 'PUT',
      user: { role: 'ADMIN' }, 
    }

    const res = await updateOrderHandler(updateEvent as any)

    if (res.statusCode !== 200) {
      console.log('Update response body:', res.body)
    }

    expect(res.statusCode).toBe(200)
    const responseBody = JSON.parse(res.body)
    expect(responseBody.status).toBe('shipped')
  })

  it('should return 400 if order ID is missing', async () => {
    const event = {
      pathParameters: {},
      body: JSON.stringify({
        status: 'cancelled',
      }),
      headers: {},
      httpMethod: 'PUT',
    }

    const res = await updateOrderHandler(event as any)
    const body = JSON.parse(res.body)

    expect(res.statusCode).toBe(400)
    expect(body.error).toBe('Validation failed')
  })

  it('should return 400 for invalid status', async () => {
    const event = {
      pathParameters: { id: orderId },
      body: JSON.stringify({
        status: 'INVALID_STATUS',
      }),
      headers: {},
      httpMethod: 'PUT',
    }

    const res = await updateOrderHandler(event as any)
    const body = JSON.parse(res.body)

    expect(res.statusCode).toBe(400)
    expect(body.error).toBe('Validation failed')
  })
})
