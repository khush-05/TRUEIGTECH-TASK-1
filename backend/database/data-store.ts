// In-memory data store for the Instagram clone
// This simulates a database without requiring actual database setup

export interface User {
  id: string
  username: string
  email: string
  password: string // In production, this would be hashed
  fullName: string
  bio?: string
  avatar?: string
  followers: string[] // user IDs
  following: string[] // user IDs
  createdAt: Date
}

export interface Post {
  id: string
  userId: string
  imageUrl: string
  caption: string
  likes: string[] // user IDs who liked
  createdAt: Date
}

export interface Comment {
  id: string
  postId: string
  userId: string
  text: string
  createdAt: Date
}

// In-memory storage
const users: User[] = [
  {
    id: "1",
    username: "johndoe",
    email: "john@example.com",
    password: "password123",
    fullName: "John Doe",
    bio: "Photography enthusiast 📷",
    avatar: "/professional-headshot.png",
    followers: ["2", "3"],
    following: ["2"],
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    username: "janedoe",
    email: "jane@example.com",
    password: "password123",
    fullName: "Jane Doe",
    bio: "Travel blogger ✈️",
    avatar: "/woman-profile.png",
    followers: ["1", "3"],
    following: ["1", "3"],
    createdAt: new Date("2024-01-02"),
  },
  {
    id: "3",
    username: "mike_wilson",
    email: "mike@example.com",
    password: "password123",
    fullName: "Mike Wilson",
    bio: "Fitness coach 💪",
    avatar: "/man-athlete.png",
    followers: ["2"],
    following: ["1", "2"],
    createdAt: new Date("2024-01-03"),
  },
  {
    id: "4",
    username: "sarah_johnson",
    email: "sarah@example.com",
    password: "password123",
    fullName: "Sarah Johnson",
    bio: "Food lover & chef 🍳",
    avatar: "/woman-chef-preparing-food.png",
    followers: ["1"],
    following: ["2", "3"],
    createdAt: new Date("2024-01-04"),
  },
]

const posts: Post[] = [
  {
    id: "1",
    userId: "1",
    imageUrl: "/sunset-beach-tranquil.png",
    caption: "Beautiful sunset at the beach 🌅",
    likes: [], // Removed default likes so posts start with no likes
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    userId: "2",
    imageUrl: "/majestic-mountain-vista.png",
    caption: "Hiking adventures in the mountains!",
    likes: [], // Removed default likes
    createdAt: new Date("2024-01-16"),
  },
  {
    id: "3",
    userId: "3",
    imageUrl: "/gym-workout.png",
    caption: "Leg day motivation 💪",
    likes: [], // Removed default likes
    createdAt: new Date("2024-01-17"),
  },
  {
    id: "4",
    userId: "1",
    imageUrl: "/cozy-coffee-cafe.png",
    caption: "Morning coffee vibes ☕",
    likes: [], // Removed default likes
    createdAt: new Date("2024-01-18"),
  },
]

const comments: Comment[] = [
  {
    id: "1",
    postId: "1",
    userId: "2",
    text: "Amazing shot! 😍",
    createdAt: new Date("2024-01-15T10:30:00"),
  },
  {
    id: "2",
    postId: "1",
    userId: "3",
    text: "Love this!",
    createdAt: new Date("2024-01-15T11:00:00"),
  },
  {
    id: "3",
    postId: "2",
    userId: "1",
    text: "Where is this?",
    createdAt: new Date("2024-01-16T09:00:00"),
  },
]

// Data access functions
export const dataStore = {
  // Users
  getAllUsers: () => users,
  getUserById: (id: string) => users.find((u) => u.id === id),
  getUserByUsername: (username: string) => users.find((u) => u.username === username),
  getUserByEmail: (email: string) => users.find((u) => u.email === email),
  createUser: (user: Omit<User, "id" | "createdAt">) => {
    const newUser: User = {
      ...user,
      id: String(users.length + 1),
      createdAt: new Date(),
    }
    users.push(newUser)
    return newUser
  },
  updateUser: (id: string, updates: Partial<User>) => {
    const index = users.findIndex((u) => u.id === id)
    if (index !== -1) {
      users[index] = { ...users[index], ...updates }
      return users[index]
    }
    return null
  },

  // Posts
  getAllPosts: () => posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  getFeedPosts: (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return []

    // Get posts from users that the current user follows
    const feedPosts = posts.filter((p) => user.following.includes(p.userId))
    return feedPosts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },
  getPost: (id: string) => posts.find((p) => p.id === id),
  getUserPosts: (userId: string) =>
    posts.filter((p) => p.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  createPost: (userId: string, imageUrl: string, caption: string) => {
    const newPost: Post = {
      userId,
      imageUrl,
      caption,
      id: String(posts.length + 1),
      likes: [],
      createdAt: new Date(),
    }
    posts.push(newPost)
    return newPost
  },
  toggleLike: (postId: string, userId: string) => {
    const post = posts.find((p) => p.id === postId)
    if (post) {
      const index = post.likes.indexOf(userId)
      if (index > -1) {
        post.likes.splice(index, 1)
      } else {
        post.likes.push(userId)
      }
      return post
    }
    return null
  },
  deletePost: (postId: string) => {
    const index = posts.findIndex((p) => p.id === postId)
    if (index !== -1) {
      posts.splice(index, 1)
      return true
    }
    return false
  },

  // Comments
  getComments: (postId: string) =>
    comments.filter((c) => c.postId === postId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
  addComment: (postId: string, userId: string, text: string) => {
    const newComment: Comment = {
      postId,
      userId,
      text,
      id: String(comments.length + 1),
      createdAt: new Date(),
    }
    comments.push(newComment)
    return newComment
  },

  // Follow system
  followUser: (followerId: string, followingId: string) => {
    const follower = users.find((u) => u.id === followerId)
    const following = users.find((u) => u.id === followingId)
    if (follower && following) {
      if (!follower.following.includes(followingId)) {
        follower.following.push(followingId)
        following.followers.push(followerId)
      }
      return true
    }
    return false
  },
  unfollowUser: (followerId: string, followingId: string) => {
    const follower = users.find((u) => u.id === followerId)
    const following = users.find((u) => u.id === followingId)
    if (follower && following) {
      follower.following = follower.following.filter((id) => id !== followingId)
      following.followers = following.followers.filter((id) => id !== followerId)
      return true
    }
    return false
  },
}
