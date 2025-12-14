"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Settings, Grid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Header } from "@/frontend/components/header"
import { useAuth } from "@/frontend/contexts/auth-context"
import type { User, Post } from "@/backend/types"

export default function ProfilePage({ params }: { params: { id: string } }) {
  const { id } = params
  const { user: currentUser } = useAuth()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [isFollowLoading, setIsFollowLoading] = useState(false)

  const [showFollowersModal, setShowFollowersModal] = useState(false)
  const [showFollowingModal, setShowFollowingModal] = useState(false)
  const [followers, setFollowers] = useState<User[]>([])
  const [following, setFollowing] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  const isOwnProfile = currentUser?.id === id

  useEffect(() => {
    if (!currentUser) {
      router.push("/login")
      return
    }

    const loadProfile = async () => {
      try {
        const [userRes, postsRes] = await Promise.all([fetch(`/api/users/${id}`), fetch(`/api/users/${id}/posts`)])

        const userData = await userRes.json()
        const postsData = await postsRes.json()

        if (userData.success) {
          setUser(userData.user)
          setIsFollowing(currentUser ? userData.user.followers.includes(currentUser.id) : false)
        }

        if (postsData.success) {
          setPosts(postsData.posts)
        }
      } catch (error) {
        console.error("Failed to load profile:", error)
      }

      setIsLoading(false)
    }

    loadProfile()
    const interval = setInterval(loadProfile, 3000)
    return () => clearInterval(interval)
  }, [id, currentUser, router])

  const loadFollowers = async () => {
    if (!user) return
    setLoadingUsers(true)
    try {
      const followerUsers = await Promise.all(
        user.followers.map(async (userId) => {
          const res = await fetch(`/api/users/${userId}`)
          const data = await res.json()
          return data.success ? data.user : null
        }),
      )
      setFollowers(followerUsers.filter(Boolean))
      setShowFollowersModal(true)
    } catch (error) {
      console.error("Failed to load followers:", error)
    }
    setLoadingUsers(false)
  }

  const loadFollowing = async () => {
    if (!user) return
    setLoadingUsers(true)
    try {
      const followingUsers = await Promise.all(
        user.following.map(async (userId) => {
          const res = await fetch(`/api/users/${userId}`)
          const data = await res.json()
          return data.success ? data.user : null
        }),
      )
      setFollowing(followingUsers.filter(Boolean))
      setShowFollowingModal(true)
    } catch (error) {
      console.error("Failed to load following:", error)
    }
    setLoadingUsers(false)
  }

  const handleFollow = async () => {
    if (!currentUser) return

    setIsFollowLoading(true)
    const endpoint = isFollowing ? `/api/users/${id}/unfollow` : `/api/users/${id}/follow`

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      })

      if (response.ok) {
        setIsFollowing(!isFollowing)
        if (user) {
          setUser({
            ...user,
            followers: isFollowing
              ? user.followers.filter((fid) => fid !== currentUser.id)
              : [...user.followers, currentUser.id],
          })
        }
      }
    } catch (error) {
      console.error("Failed to follow/unfollow:", error)
    }

    setIsFollowLoading(false)
  }

  if (isLoading || !user) {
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

      <main className="container max-w-4xl mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-center md:items-start pb-8 border-b">
          <Avatar className="h-32 w-32 md:h-40 md:w-40">
            <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.fullName} />
            <AvatarFallback className="text-4xl">{user.fullName[0]}</AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-4 text-center md:text-left w-full">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <h1 className="text-2xl font-semibold">{user.username}</h1>
              {isOwnProfile ? (
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant={isFollowing ? "outline" : "default"}
                  onClick={handleFollow}
                  disabled={isFollowLoading}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
              )}
            </div>

            <div className="flex gap-8 justify-center md:justify-start">
              <div>
                <span className="font-semibold">{posts.length}</span>{" "}
                <span className="text-muted-foreground">posts</span>
              </div>
              <button onClick={loadFollowers} className="hover:opacity-70 transition-opacity">
                <span className="font-semibold">{user.followers.length}</span>{" "}
                <span className="text-muted-foreground">followers</span>
              </button>
              <button onClick={loadFollowing} className="hover:opacity-70 transition-opacity">
                <span className="font-semibold">{user.following.length}</span>{" "}
                <span className="text-muted-foreground">following</span>
              </button>
            </div>

            <div className="space-y-1">
              <p className="font-semibold">{user.fullName}</p>
              {user.bio && <p className="text-sm">{user.bio}</p>}
            </div>
          </div>
        </div>

        <div className="py-8">
          <div className="flex items-center gap-2 mb-6">
            <Grid className="h-4 w-4" />
            <span className="text-sm font-semibold uppercase">Posts</span>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No posts yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 md:gap-4">
              {posts.map((post) => (
                <Link key={post.id} href={`/post/${post.id}`}>
                  <div className="relative aspect-square bg-muted rounded-md overflow-hidden hover:opacity-80 transition-opacity cursor-pointer">
                    <Image
                      src={post.imageUrl || "/placeholder.svg"}
                      alt={post.caption || "Post"}
                      fill
                      className="object-cover"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Dialog open={showFollowersModal} onOpenChange={setShowFollowersModal}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Followers</DialogTitle>
          </DialogHeader>
          {loadingUsers ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : followers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No followers yet</p>
          ) : (
            <div className="space-y-3">
              {followers.map((follower) => (
                <Link
                  key={follower.id}
                  href={`/profile/${follower.id}`}
                  onClick={() => setShowFollowersModal(false)}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={follower.avatar || "/placeholder.svg"} alt={follower.fullName} />
                    <AvatarFallback>{follower.fullName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{follower.username}</p>
                    <p className="text-sm text-muted-foreground">{follower.fullName}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showFollowingModal} onOpenChange={setShowFollowingModal}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Following</DialogTitle>
          </DialogHeader>
          {loadingUsers ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : following.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Not following anyone yet</p>
          ) : (
            <div className="space-y-3">
              {following.map((followedUser) => (
                <Link
                  key={followedUser.id}
                  href={`/profile/${followedUser.id}`}
                  onClick={() => setShowFollowingModal(false)}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={followedUser.avatar || "/placeholder.svg"} alt={followedUser.fullName} />
                    <AvatarFallback>{followedUser.fullName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold">{followedUser.username}</p>
                    <p className="text-sm text-muted-foreground">{followedUser.fullName}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
