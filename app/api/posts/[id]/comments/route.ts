import { type NextRequest, NextResponse } from "next/server"
import { postService } from "@/backend/services/post-service"

// Get comments for a post
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const comments = postService.getCommentsByPostId(id)
    return NextResponse.json({ success: true, comments }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// Add a comment to a post
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()
    const { userId, content } = body

    if (!userId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const updatedPost = postService.addComment(id, userId, content)
    return NextResponse.json(updatedPost)
  } catch (error) {
    return NextResponse.json({ error: "Failed to add comment" }, { status: 500 })
  }
}
