import { type NextRequest, NextResponse } from "next/server"
import { postService } from "@/backend/services/post-service"
import { dataStore } from "@/backend/database/data-store"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const posts = postService.getPostsByUserId(id)

    const postsWithUsers = posts
      .map((post) => {
        const user = dataStore.getUserById(post.userId)
        if (!user) return null

        const comments = dataStore.getComments(post.id)
        const commentsWithUsers = comments.map((comment) => {
          const commentUser = dataStore.getUserById(comment.userId)
          return commentUser ? { ...comment, user: commentUser } : comment
        })

        return {
          ...post,
          user: {
            id: user.id,
            username: user.username,
            fullName: user.fullName,
            avatar: user.avatar,
          },
          comments: commentsWithUsers,
        }
      })
      .filter(Boolean)

    return NextResponse.json({ success: true, posts: postsWithUsers }, { status: 200 })
  } catch (error) {
    console.error(" Error fetching user posts:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
