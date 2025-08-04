import { APIGatewayProxyEvent } from 'aws-lambda'

export type UserRole = 'ADMIN' | 'USER'

export interface AuthUser {
  userId: string
  email: string
  role: UserRole
}

export interface APIGatewayProxyEventWithUser extends APIGatewayProxyEvent {
  user?: AuthUser
}
