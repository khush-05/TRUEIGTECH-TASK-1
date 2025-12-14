import { dataStore } from "../database/data-store"
import type { User } from "../types"

export class UserService {
  static getUserById(userId: string): Omit<User, "password" | "email"> | null {
    const user = dataStore.getUserById(userId)
    if (!user) return null

    const { password, email, ...userWithoutSensitiveData } = user
    return userWithoutSensitiveData
  }

  static getUserByEmail(email: string): User | null {
    return dataStore.getUserByEmail(email)
  }

  static getUserByUsername(username: string): User | null {
    return dataStore.getUserByUsername(username)
  }

  static followUser(currentUserId: string, targetUserId: string): boolean {
    return dataStore.followUser(currentUserId, targetUserId)
  }

  static unfollowUser(currentUserId: string, targetUserId: string): boolean {
    return dataStore.unfollowUser(currentUserId, targetUserId)
  }

  static getAllUsers(): Omit<User, "password" | "email">[] {
    return dataStore.getAllUsers().map(({ password, email, ...user }) => user)
  }
}

export const userService = new UserService()
