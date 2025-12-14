"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Header } from "@/frontend/components/header"
import { useAuth } from "@/frontend/contexts/auth-context"
import type { User } from "@/backend/types"

export default function ExplorePage() {
  const { user: currentUser, fetchWithAuth } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!currentUser) {
      router.push("/login")
      return
    }

    const loadUsers = async () => {
      try {
        const allUserIds = ["1", "2", "3", "4"]
        const userPromises = allUserIds.map(async (id) => {
          try {
            const response = await fetchWithAuth(`/api/users/${id}`)
            if (!response.ok) {
              return null
            }
            return await response.json()
          } catch (err) {
            return null
          }
        })

        const results = await Promise.all(userPromises)
        const fetchedUsers = results.filter((r) => r && r.success && r.user.id !== currentUser.id).map((r) => r.user)

        setUsers(fetchedUsers)
        setFollowingIds(new Set(currentUser.following))
      } catch (error) {
        console.error("Failed to load users:", error)
      }
      setIsLoading(false)
    }

    loadUsers()
    const interval = setInterval(loadUsers, 3000)
    return () => clearInterval(interval)
  }, [currentUser, router, fetchWithAuth])

  const handleFollow = async (userId: string) => {
    if (!currentUser) return

    const isFollowing = followingIds.has(userId)
    const endpoint = isFollowing ? `/api/users/${userId}/unfollow` : `/api/users/${userId}/follow`

    try {
      const response = await fetchWithAuth(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      })

      if (response.ok) {
        setFollowingIds((prev) => {
          const newSet = new Set(prev)
          if (isFollowing) {
            newSet.delete(userId)
          } else {
            newSet.add(userId)
          }
          return newSet
        })
      }
    } catch (error) {
      console.error("Failed to follow/unfollow:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-2xl mx-auto py-8 px-4">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold mb-2">Discover People</h1>
            <p className="text-muted-foreground">Find and follow other users</p>
          </div>

          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/50 transition-colors"
              >
                <Link href={`/profile/${user.id}`} className="flex items-center gap-4 flex-1">
                  <Avatar className="h-14 w-14 ring-2 ring-background">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.fullName} />
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white text-lg">
                      {user.fullName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold hover:underline">{user.username}</p>
                    <p className="text-sm text-muted-foreground">{user.fullName}</p>
                    {user.bio && <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{user.bio}</p>}
                  </div>
                </Link>
                <Button
                  size="sm"
                  variant={followingIds.has(user.id) ? "outline" : "default"}
                  onClick={() => handleFollow(user.id)}
                  className="ml-4"
                >
                  {followingIds.has(user.id) ? "Following" : "Follow"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
