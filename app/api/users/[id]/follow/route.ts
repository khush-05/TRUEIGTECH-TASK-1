import { type NextRequest, NextResponse } from "next/server"
import { userService } from "@/backend/services/user-service"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 })
    }

    if (userId === id) {
      return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 })
    }

    const success = userService.followUser(userId, id)
    if (!success) {
      return NextResponse.json({ error: "Failed to follow user" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
