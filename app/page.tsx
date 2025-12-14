"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PostCard } from "@/frontend/components/post-card"
import { Header } from "@/frontend/components/header"
import { useAuth } from "@/frontend/contexts/auth-context"
import type { Post } from "@/backend/types"

export default function HomePage() {
  const { user, fetchWithAuth } = useAuth()
  const router = useRouter()
  const [posts, setPosts] = useState<Post[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
    }
  }, [user, router])

  const loadPosts = async () => {
    try {
      const response = await fetchWithAuth("/api/posts")
      const data = await response.json()
      if (data.success) {
        setPosts(data.posts)
      }
    } catch (error) {
      console.error("Failed to load posts:", error)
    }
    setIsLoading(false)
  }

  useEffect(() => {
    if (user) {
      loadPosts()
      const interval = setInterval(loadPosts, 2000)
      return () => clearInterval(interval)
    }
  }, [user])

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-2xl mx-auto py-8 px-4 space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <p className="text-muted-foreground">No posts in your feed yet.</p>
            <p className="text-sm text-muted-foreground">Follow users to see their posts here!</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} onUpdate={loadPosts} />)
        )}
      </main>
    </div>
  )
}
