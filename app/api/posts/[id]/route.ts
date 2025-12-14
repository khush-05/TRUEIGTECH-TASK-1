import { type NextRequest, NextResponse } from "next/server"
import { dataStore } from "@/backend/database/data-store"

// Get a specific post
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const post = dataStore.getPostById(id)

    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, post }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
