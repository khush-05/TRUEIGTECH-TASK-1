import { dataStore, type User } from "../database/data-store"

// Session storage - in production, use Redis or a proper session store
const sessions = new Map<string, { userId: string; token: string; expiresAt: number }>()

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupData {
  username: string
  email: string
  password: string
  fullName: string
}

export const auth = {
  login: (credentials: LoginCredentials): { success: boolean; user?: User; token?: string; error?: string } => {
    try {
      const user = dataStore.getUserByEmail(credentials.email)

      if (!user) {
        return { success: false, error: "User not found" }
      }

      if (user.password !== credentials.password) {
        return { success: false, error: "Invalid password" }
      }

      // Create session token
      const token = `token_${user.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const expiresAt = Date.now() + 24 * 60 * 60 * 1000 // 24 hours

      sessions.set(token, { userId: user.id, token, expiresAt })

      // Don't return password
      const { password, ...userWithoutPassword } = user
      return { success: true, user: userWithoutPassword as User, token }
    } catch (error) {
      console.error("Login error:", error)
      return { success: false, error: "Login failed" }
    }
  },

  signup: (data: SignupData): { success: boolean; user?: User; token?: string; error?: string } => {
    try {
      // Check if user already exists
      const existingUser = dataStore.getUserByEmail(data.email)
      if (existingUser) {
        return { success: false, error: "Email already registered" }
      }

      const existingUsername = dataStore.getUserByUsername(data.username)
      if (existingUsername) {
        return { success: false, error: "Username already taken" }
      }

      // Create new user
      const newUser = dataStore.createUser({
        username: data.username,
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        bio: "",
        followers: [],
        following: [],
      })

      // Create session
      const token = `token_${newUser.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const expiresAt = Date.now() + 24 * 60 * 60 * 1000 // 24 hours

      sessions.set(token, { userId: newUser.id, token, expiresAt })

      const { password, ...userWithoutPassword } = newUser
      return { success: true, user: userWithoutPassword as User, token }
    } catch (error) {
      console.error(" Signup error:", error)
      return { success: false, error: "Signup failed" }
    }
  },

  logout: (token: string) => {
    sessions.delete(token)
    return { success: true }
  },

  getUserFromToken: (token: string): User | null => {
    try {
      const session = sessions.get(token)

      if (!session) {
        console.log(" No session found for token")
        return null
      }

      // Check if session expired
      if (session.expiresAt < Date.now()) {
        console.log(" Session expired")
        sessions.delete(token)
        return null
      }

      const user = dataStore.getUserById(session.userId)
      if (user) {
        const { password, ...userWithoutPassword } = user
        return userWithoutPassword as User
      }

      return null
    } catch (error) {
      console.error("getUserFromToken error:", error)
      return null
    }
  },

  cleanExpiredSessions: () => {
    const now = Date.now()
    for (const [token, session] of sessions.entries()) {
      if (session.expiresAt < now) {
        sessions.delete(token)
      }
    }
  },
}

setInterval(
  () => {
    auth.cleanExpiredSessions()
  },
  60 * 60 * 1000,
)
