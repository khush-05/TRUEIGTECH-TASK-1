import { users } from "../database/data-store"
import { hashPassword, verifyPassword, generateToken } from "../auth/auth-utils"
import type { User, AuthResponse } from "../types"

export class AuthService {
  static async login(email: string, password: string): Promise<AuthResponse | null> {
    const user = users.find((u) => u.email === email)

    if (!user) {
      return null
    }

    const isValid = await verifyPassword(password, user.password)
    if (!isValid) {
      return null
    }

    const { password: _, ...userWithoutPassword } = user
    const token = generateToken(user.id)

    return {
      user: userWithoutPassword,
      token,
    }
  }

  static async signup(
    email: string,
    password: string,
    username: string,
    fullName: string,
  ): Promise<AuthResponse | null> {
    // Check if user already exists
    if (users.find((u) => u.email === email || u.username === username)) {
      return null
    }

    const hashedPassword = await hashPassword(password)

    const newUser: User = {
      id: (users.length + 1).toString(),
      email,
      password: hashedPassword,
      username,
      fullName,
      bio: "",
      avatar: "/placeholder-user.jpg",
      followers: [],
      following: [],
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)

    const { password: _, ...userWithoutPassword } = newUser
    const token = generateToken(newUser.id)

    return {
      user: userWithoutPassword,
      token,
    }
  }

  static verifyToken(token: string): string | null {
    // In production, verify JWT token properly
    // For now, just return the token as user ID
    return token || null
  }
}
