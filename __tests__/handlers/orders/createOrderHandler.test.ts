import { baseHandler as createOrderHandler } from '../../../src/functions/orders/createOrder'
import prisma from '../../../testUtils/prismaTestClient'

jest.mock('@middy/core', () => {
  return (handler: any) => ({
    use: jest.fn().mockReturnThis(),
    handler,
  })
})

describe('createOrderHandler', () => {
  let book1Id: string
  let book2Id: string

  beforeAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()

    await prisma.user.create({
      data: {
        id: '688d6ed5b67fcae7751d9e43',
        name: 'Order Tester',
        email: 'ordertester@example.com',
        password: 'hashedpw',
        role: 'USER',
      },
    })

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
  })

  afterAll(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.book.deleteMany()
    await prisma.user.deleteMany()
    await prisma.$disconnect()
  })

  it('should create a new order successfully', async () => {
    const event = {
      body: JSON.stringify({
        items: [
          { bookId: book1Id, title: 'Test Book 1', price: 10, quantity: 2 },
          { bookId: book2Id, title: 'Test Book 2', price: 20, quantity: 1 },
        ],
        totalPrice: 40,
        status: 'pending',
      }),
      headers: {},
      httpMethod: 'POST',
      path: '/orders',
      queryStringParameters: null,
      user: {
        userId: '688d6ed5b67fcae7751d9e43',  
        email: 'user2@innwabookstore.com',
        role: 'USER',
      },
    }

    const res = await createOrderHandler(event as any)

    expect(res.statusCode).toBe(201)

    const body = JSON.parse(res.body)
    expect(body.userId).toBe('688d6ed5b67fcae7751d9e43')
    expect(body.totalPrice).toBe(40)
    expect(body.status).toBe('pending')
    expect(body.items.length).toBe(2)
    expect(body.items[0].bookId).toBe(book1Id)
    expect(body.items[0].quantity).toBe(2)
  })

  it('should return 400 if validation fails', async () => {
    const invalidEvent = {
      body: JSON.stringify({
        items: [],
        totalPrice: -10,
      }),
      headers: {},
      httpMethod: 'POST',
      path: '/orders',
      queryStringParameters: null,
      user: {
        userId: '688d6ed5b67fcae7751d9e43',
        email: 'user2@innwabookstore.com',
        role: 'USER',
      },
    }

    const res = await createOrderHandler(invalidEvent as any)
    expect(res.statusCode).toBe(400)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('Validation failed')
  })

  it('should return 400 if one or more books not found', async () => {
    const event = {
      body: JSON.stringify({
        items: [
          { bookId: '000000000000000000000000', title: 'Fake Book', price: 10, quantity: 1 },
        ],
        totalPrice: 10,
      }),
      headers: {},
      httpMethod: 'POST',
      path: '/orders',
      queryStringParameters: null,
      user: {
        userId: '688d6ed5b67fcae7751d9e43',
        email: 'user2@innwabookstore.com',
        role: 'USER',
      },
    }

    const res = await createOrderHandler(event as any)
    expect(res.statusCode).toBe(400)

    const body = JSON.parse(res.body)
    expect(body.error).toBe('One or more books not found')
  })
})
