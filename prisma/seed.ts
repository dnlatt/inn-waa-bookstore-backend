import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding data...")

  // Categories
  const programming = await prisma.category.create({
    data: {
      name: "Programming"
    }
  })
  const selfHelp = await prisma.category.create({
    data: {
      name: "Self-help"
    }
  })

  // Books
  await prisma.book.createMany({
    data: [
      {
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt",
        description: "A classic software engineering book.",
        price: 45.0,
        stock: 10,
        categoryId: programming.id,
        imageUrl: "https://example.com/pragmatic.jpg",
      },
      {
        title: "Clean Code",
        author: "Robert C. Martin",
        description: "Write clean and maintainable code.",
        price: 50.0,
        stock: 5,
        categoryId: programming.id,
        imageUrl: "https://example.com/cleancode.jpg",
      },
      {
        title: "Atomic Habits",
        author: "James Clear",
        description: "Improve your habits and life.",
        price: 30.0,
        stock: 20,
        categoryId: selfHelp.id,
        imageUrl: "https://example.com/atomic.jpg",
      }
    ]
  })

  // Users
  const user = await prisma.user.create({
    data: {
      name: "Regular User",
      email: "user@example.com",
      password: "hashedpassword123", // In real app, use bcrypt
      role: "USER"
    }
  })

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@example.com",
      password: "adminhashed123", // In real app, use bcrypt
      role: "ADMIN"
    }
  })

  // Order
  await prisma.order.create({
    data: {
      userId: user.id,
      totalPrice: 75.0,
      items: [
        {
          bookId: "dummy-book-id-1",
          title: "Atomic Habits",
          price: 30.0,
          quantity: 1
        },
        {
          bookId: "dummy-book-id-2",
          title: "The Pragmatic Programmer",
          price: 45.0,
          quantity: 1
        }
      ],
      status: "pending"
    }
  })

  console.log("✅ Seed complete.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
