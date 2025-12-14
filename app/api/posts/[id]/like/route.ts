import { type NextRequest, NextResponse } from "next/server"
import { dataStore } from "@/backend/database/data-store"
import { auth } from "@/backend/auth/auth-utils"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const user = auth.getUserFromToken(token)

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      )
    }

    const { id } = params
    const post = dataStore.toggleLike(id, user.id)

    if (!post) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404 }
      )
    }

    const postUser = dataStore.getUserById(post.userId)

    const populatedPost = {
      ...post,
      user: postUser
        ? {
            id: postUser.id,
            username: postUser.username,
            fullName: postUser.fullName,
            avatar: postUser.avatar,
          }
        : undefined,
    }

    return NextResponse.json(
      { success: true, post: populatedPost },
      { status: 200 }
    )
  } catch (error) {
    console.error("Error toggling like:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
