"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Header } from "@/frontend/components/header"
import { useAuth } from "@/frontend/contexts/auth-context"
import { Heart } from "lucide-react"
import type { Post, User } from "@/backend/types"

interface Notification {
  id: string
  type: "like" | "follow"
  user: User
  post?: Post
  timestamp: Date
}

export default function NotificationsPage() {
  const { user: currentUser, fetchWithAuth } = useAuth()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!currentUser) {
      router.push("/login")
      return
    }

    const loadNotifications = async () => {
      try {
        // Get posts created by current user
        const postsRes = await fetchWithAuth(`/api/users/${currentUser.id}/posts`)

        if (!postsRes.ok) {
          console.error("Failed to fetch posts:", postsRes.status)
          setIsLoading(false)
          return
        }

        const postsData = await postsRes.json()

        if (postsData.success) {
          const myPosts: Post[] = postsData.posts
          const notifs: Notification[] = []

          // Get likes on my posts
          for (const post of myPosts) {
            if (!post.likes || post.likes.length === 0) continue

            for (const userId of post.likes) {
              if (userId !== currentUser.id) {
                try {
                  const userRes = await fetchWithAuth(`/api/users/${userId}`)
                  if (!userRes.ok) continue
                  const userData = await userRes.json()
                  if (userData.success) {
                    notifs.push({
                      id: `like-${post.id}-${userId}`,
                      type: "like",
                      user: userData.user,
                      post,
                      timestamp: post.createdAt,
                    })
                  }
                } catch (err) {
                  console.error(`Failed to fetch user ${userId}:`, err)
                  continue
                }
              }
            }
          }

          // Get followers
          const currentUserRes = await fetchWithAuth(`/api/users/${currentUser.id}`)
          if (!currentUserRes.ok) {
            setNotifications(notifs)
            setIsLoading(false)
            return
          }

          const currentUserData = await currentUserRes.json()
          if (currentUserData.success && currentUserData.user.followers) {
            for (const followerId of currentUserData.user.followers) {
              try {
                const userRes = await fetchWithAuth(`/api/users/${followerId}`)
                if (!userRes.ok) continue
                const userData = await userRes.json()
                if (userData.success) {
                  notifs.push({
                    id: `follow-${followerId}`,
                    type: "follow",
                    user: userData.user,
                    timestamp: userData.user.createdAt,
                  })
                }
              } catch (err) {
                console.error(` Failed to fetch follower ${followerId}:`, err)
                continue
              }
            }
          }

          // Sort by most recent
          notifs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          setNotifications(notifs)
        }
      } catch (error) {
        console.error("Failed to load notifications:", error)
      }
      setIsLoading(false)
    }

    loadNotifications()
    const interval = setInterval(loadNotifications, 5000)
    return () => clearInterval(interval)
  }, [currentUser, router, fetchWithAuth])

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
            <h1 className="text-2xl font-bold mb-2">Notifications</h1>
            <p className="text-muted-foreground">Recent activity on your account</p>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="flex items-center gap-4 p-4 rounded-xl border bg-card hover:bg-accent/50 transition-colors"
                >
                  <Link href={`/profile/${notif.user.id}`}>
                    <Avatar className="h-12 w-12 ring-2 ring-background cursor-pointer">
                      <AvatarImage src={notif.user.avatar || "/placeholder.svg"} alt={notif.user.fullName} />
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                        {notif.user.fullName[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    {notif.type === "like" ? (
                      <p className="text-sm">
                        <Link href={`/profile/${notif.user.id}`} className="font-semibold hover:underline">
                          {notif.user.username}
                        </Link>{" "}
                        liked your post
                        {notif.post && (
                          <>
                            {" "}
                            <Link href={`/post/${notif.post.id}`} className="text-muted-foreground hover:underline">
                              "{notif.post.caption?.substring(0, 30)}
                              {notif.post.caption && notif.post.caption.length > 30 ? "..." : ""}"
                            </Link>
                          </>
                        )}
                      </p>
                    ) : (
                      <p className="text-sm">
                        <Link href={`/profile/${notif.user.id}`} className="font-semibold hover:underline">
                          {notif.user.username}
                        </Link>{" "}
                        started following you
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(notif.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  {notif.post && (
                    <Link href={`/post/${notif.post.id}`}>
                      <img
                        src={notif.post.imageUrl || "/placeholder.svg"}
                        alt="Post"
                        className="h-12 w-12 object-cover rounded cursor-pointer"
                      />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
