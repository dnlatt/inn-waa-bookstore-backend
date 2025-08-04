# 📚 Inn-Waa Bookstore Backend

A modern backend for managing a bookstore with RESTful APIs, built with TypeScript, Prisma (MongoDB), and deployed on AWS Lambda using the Serverless Framework.

---

## ⚙️ Tech Stack

- **Language**: TypeScript (Node.js v20)
- **Database**: MongoDB (via Prisma ORM)
- **API**: REST (Lambda handlers)
- **Deployment**: AWS Lambda + API Gateway (via Serverless Framework)
- **Testing**: Jest
- **Validation**: Zod

---

## ✨ Features

- 🔐 JWT-based Authentication (admin & user roles)
- 📚 Full CRUD for Books
- 📂 Category Management
- 🛒 Orders & Users Management
- ✅ Unit & Integration Testing with Jest

---

## 📁 Project Structure

**test** # Jest test cases

```bash
prisma/ # Prisma schema and seed
src/
├── functions/ # Request handlers
├── middlewares/ # Auth, error handling
├── schemas/ # Zod validation
├── types/
serverless.yml # Deployment config
.github/workflows/ # CI/CD config
```

---

## 🛠️ Getting Started

### 1. Clone this Repository

```bash
git clone https://github.com/dnlatt/inn-waa-bookstore-backend.git
cd inn-waa-bookstore-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a .env file:

```bash
DATABASE_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/bookstore
JWT_SECRET=your_secret_key
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=your_bucket_name
```

### 4. Prisma Setup

```bash
npx prisma generate
npx prisma db push
npx prisma db seed // Seed
```

### 🧪 Testing

```bash
npm run test
```

###🔌 Run Locally

```bash
npm run serverless
```

### 🧪 Postman Collection

A Postman collection is included to test the API endpoints easily.

➤ How to Use:
Open Postman.

Click Import and select the file:
postman/InnWa-BookStore.postman_collection.json

Make sure the Postman environment Local is selected.

```bash
{
  "base_url": "http://localhost:4000",
  "jwt_token": "<copy from login response>"
}
```

Run the Login API first (POST /auth/login) with a valid email and password.

✅ The JWT token will be automatically stored in the environment variable jwt_token.

All protected routes will automatically include this token via:

```bash
Authorization: Bearer {{jwt_token}}
```

### 📄 License

MIT
