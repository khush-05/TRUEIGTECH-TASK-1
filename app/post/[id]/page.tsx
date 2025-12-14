"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Heart, Send, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Header } from "@/frontend/components/header"
import { useAuth } from "@/frontend/contexts/auth-context"
import type { Post } from "@/backend/types"

export default function PostDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const { user, fetchWithAuth } = useAuth()
  const router = useRouter()
  const [post, setPost] = useState<Post | null>(null)
  const [newComment, setNewComment] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }

    const loadPost = async () => {
      try {
        const response = await fetchWithAuth(`/api/posts/${id}`)
        const data = await response.json()

        if (data.success) {
          setPost(data.post)
        }
      } catch (error) {
        console.error("Failed to load post:", error)
      }

      setIsLoading(false)
    }

    loadPost()
    const interval = setInterval(loadPost, 2000)
    return () => clearInterval(interval)
  }, [id, user, router, fetchWithAuth])

  const handleLike = async () => {
    if (!user || !post) return

    try {
      await fetchWithAuth(`/api/posts/${id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      })
    } catch (error) {
      console.error("Failed to like post:", error)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setIsSubmitting(true)

    try {
      const response = await fetchWithAuth(`/api/posts/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, content: newComment }),
      })

      if (response.ok) {
        setNewComment("")
      }
    } catch (error) {
      console.error("Failed to post comment:", error)
    }

    setIsSubmitting(false)
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  if (isLoading || !post) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  const isLiked = user ? post.likes.includes(user.id) : false

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-5xl mx-auto py-8 px-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid md:grid-cols-2 gap-0 border rounded-xl overflow-hidden bg-card">
          <div className="relative aspect-square bg-muted">
            <Image
              src={post.imageUrl || "/placeholder.svg"}
              alt={post.caption || "Post"}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b">
              <Link href={`/profile/${post.user.id}`}>
                <Avatar className="h-10 w-10 cursor-pointer hover:opacity-80 transition-opacity">
                  <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.fullName} />
                  <AvatarFallback>{post.user.fullName[0]}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1">
                <Link href={`/profile/${post.user.id}`}>
                  <p className="font-semibold text-sm hover:opacity-70 transition-opacity">{post.user.username}</p>
                </Link>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-96">
              {post.caption && (
                <div className="flex gap-3">
                  <Link href={`/profile/${post.user.id}`}>
                    <Avatar className="h-8 w-8 cursor-pointer">
                      <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.fullName} />
                      <AvatarFallback>{post.user.fullName[0]}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    <p className="text-sm">
                      <Link href={`/profile/${post.user.id}`} className="font-semibold hover:opacity-70">
                        {post.user.username}
                      </Link>{" "}
                      {post.caption}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(post.createdAt)}</p>
                  </div>
                </div>
              )}

              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Link href={`/profile/${comment.user.id}`}>
                    <Avatar className="h-8 w-8 cursor-pointer">
                      <AvatarImage src={comment.user.avatar || "/placeholder.svg"} alt={comment.user.fullName} />
                      <AvatarFallback>{comment.user.fullName[0]}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    <p className="text-sm">
                      <Link href={`/profile/${comment.user.id}`} className="font-semibold hover:opacity-70">
                        {comment.user.username}
                      </Link>{" "}
                      {comment.content}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(comment.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t p-4 space-y-3">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleLike}>
                  <Heart className={`h-5 w-5 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
              </div>

              {post.likes.length > 0 && <p className="font-semibold text-sm">{post.likes.length} likes</p>}

              <form onSubmit={handleSubmitComment} className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={isSubmitting}
                  className="flex-1"
                />
                <Button type="submit" size="icon" disabled={!newComment.trim() || isSubmitting}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
