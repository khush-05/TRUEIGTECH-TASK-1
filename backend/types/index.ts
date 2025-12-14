export interface User {
  id: string
  username: string
  email: string
  password: string
  fullName: string
  bio: string
  avatar: string
  followers: string[]
  following: string[]
  createdAt: string
}

export interface Post {
  id: string
  userId: string
  imageUrl: string
  caption: string
  likes: string[]
  createdAt: string
}

export interface Comment {
  id: string
  postId: string
  userId: string
  text: string
  createdAt: string
  user?: Omit<User, "password" | "email"> // Added optional user field for populated data
}

export interface PostWithUser extends Post {
  user: Omit<User, "password" | "email">
  comments: CommentWithUser[]
}

export interface CommentWithUser extends Comment {
  user: Omit<User, "password" | "email">
}

export interface AuthResponse {
  user: Omit<User, "password">
  token: string
}
