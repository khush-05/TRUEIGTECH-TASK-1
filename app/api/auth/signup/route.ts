import { type NextRequest, NextResponse } from "next/server"
import { auth } from "@/backend/auth/auth-utils"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password, name } = body

    if (!username || !email || !password || !name) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      )
    }

    const result = auth.signup({
      username,
      email,
      password,
      fullName: name,
    })

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        user: result.user,
        token: result.token,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Signup route error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
