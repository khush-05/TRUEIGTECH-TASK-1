import { type NextRequest, NextResponse } from "next/server"
import { dataStore } from "@/backend/database/data-store"
import { auth } from "@/backend/auth/auth-utils"

// Get all posts from followed users only
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const user = auth.getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    // Get feed posts (only from followed users)
    const posts = dataStore.getFeedPosts(user.id)

    const postsWithUsers = posts
      .map((post) => {
        const postUser = dataStore.getUserById(post.userId)
        const postComments = dataStore.getComments(post.id)

        // Populate user data for comments
        const commentsWithUsers = postComments
          .map((comment) => {
            const commentUser = dataStore.getUserById(comment.userId)
            return {
              ...comment,
              user: commentUser
                ? {
                    id: commentUser.id,
                    username: commentUser.username,
                    fullName: commentUser.fullName,
                    avatar: commentUser.avatar,
                    bio: commentUser.bio,
                    followers: commentUser.followers,
                    following: commentUser.following,
                    createdAt: commentUser.createdAt.toISOString(),
                  }
                : null,
            }
          })
          .filter((c) => c.user !== null)

        return {
          ...post,
          createdAt: post.createdAt.toISOString(),
          user: postUser
            ? {
                id: postUser.id,
                username: postUser.username,
                fullName: postUser.fullName,
                avatar: postUser.avatar,
                bio: postUser.bio,
                followers: postUser.followers,
                following: postUser.following,
                createdAt: postUser.createdAt.toISOString(),
              }
            : null,
          comments: commentsWithUsers,
        }
      })
      .filter((p) => p.user !== null)

    return NextResponse.json({ success: true, posts: postsWithUsers }, { status: 200 })
  } catch (error) {
    console.error("GET /api/posts - Error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// Create a new post
export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const user = auth.getUserFromToken(token)
    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    const body = await request.json()
    const { imageUrl, caption } = body

    if (!imageUrl) {
      return NextResponse.json({ success: false, error: "Image URL is required" }, { status: 400 })
    }

    const newPost = dataStore.createPost({
      userId: user.id,
      imageUrl,
      caption: caption || "",
    })

    return NextResponse.json({ success: true, post: newPost }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
