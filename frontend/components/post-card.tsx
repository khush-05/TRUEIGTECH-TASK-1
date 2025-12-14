"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useAuth } from "@/frontend/contexts/auth-context"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Send, Bookmark } from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import type { Post } from "@/backend/types"

interface PostCardProps {
  post: Post
  onUpdate?: () => void
}

export function PostCard({ post: initialPost, onUpdate }: PostCardProps) {
  const { user, fetchWithAuth } = useAuth()
  const [post, setPost] = useState(initialPost)
  const [isLiked, setIsLiked] = useState(false)
  const [comment, setComment] = useState("")
  const [showComments, setShowComments] = useState(false)

  useEffect(() => {
    setPost(initialPost)
    const likes = initialPost.likes || []
    setIsLiked(likes.includes(user?.id || ""))
  }, [initialPost, user?.id])

  if (!post.user) {
    return null
  }

  const handleLike = async () => {
    try {
      console.log(" Attempting to like post:", post.id)
      const response = await fetchWithAuth(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id }),
      })

      console.log(" Like response status:", response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error(" Like failed:", errorData)
        throw new Error(errorData.error || "Failed to like post")
      }

      const result = await response.json()
      console.log(" Like result:", result)

      if (result.success && result.post) {
        const updatedPost = result.post
        updatedPost.likes = updatedPost.likes || []
        setPost(updatedPost)
        setIsLiked(updatedPost.likes.includes(user?.id))
        onUpdate?.()
      }
    } catch (error) {
      console.error("Failed to like post:", error)
      alert("Failed to like post. Please try logging in again.")
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return

    try {
      const response = await fetchWithAuth(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id, content: comment }),
      })

      if (response.ok) {
        const updatedPost = await response.json()
        updatedPost.likes = updatedPost.likes || []
        updatedPost.comments = updatedPost.comments || []
        setPost(updatedPost)
        setComment("")
        onUpdate?.()
      }
    } catch (error) {
      console.error("Failed to add comment:", error)
    }
  }

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/post/${post.id}`

    try {
      if (navigator.share && navigator.canShare) {
        await navigator.share({
          title: `${post.user.username}'s post`,
          text: post.caption,
          url: shareUrl,
        })
        return
      }
    } catch (error) {
      console.log("Web Share not available, using clipboard")
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      alert("Link copied to clipboard!")
    } catch (error) {
      prompt("Copy this link:", shareUrl)
    }
  }

  return (
    <Card className="overflow-hidden border-none shadow-lg">
      <div className="p-4">
        <Link href={`/profile/${post.userId}`} className="flex items-center gap-3">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20">
            <AvatarImage src={post.user.avatar || "/placeholder.svg"} alt={post.user.username} />
            <AvatarFallback>{post.user.username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{post.user.username}</p>
            <p className="text-xs text-muted-foreground">{post.user.fullName}</p>
          </div>
        </Link>
      </div>

      <Link href={`/post/${post.id}`}>
        <img
          src={post.imageUrl || "/placeholder.svg"}
          alt={post.caption}
          className="aspect-square w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
        />
      </Link>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLike}
              className={isLiked ? "text-red-500 hover:text-red-600" : ""}
            >
              <Heart className={`h-6 w-6 ${isLiked ? "fill-current" : ""}`} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowComments(!showComments)}>
              <MessageCircle className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleShare}>
              <Send className="h-6 w-6" />
            </Button>
          </div>
          <Button variant="ghost" size="icon">
            <Bookmark className="h-6 w-6" />
          </Button>
        </div>

        <div>
          <p className="font-semibold">{(post.likes || []).length} likes</p>
          <p className="mt-1">
            <span className="font-semibold">{post.user.username}</span> <span>{post.caption}</span>
          </p>
        </div>

        {(post.comments || []).length > 0 && (
          <Button
            variant="link"
            className="h-auto p-0 text-muted-foreground"
            onClick={() => setShowComments(!showComments)}
          >
            View all {(post.comments || []).length} comments
          </Button>
        )}

        {showComments && (post.comments || []).length > 0 && (
          <div className="space-y-2">
            {(post.comments || []).slice(0, 3).map((comment) => (
              <p key={comment.id} className="text-sm">
                <span className="font-semibold">{comment.user.username}</span> <span>{comment.content}</span>
              </p>
            ))}
            {(post.comments || []).length > 3 && (
              <Link href={`/post/${post.id}`}>
                <Button variant="link" className="h-auto p-0 text-sm text-muted-foreground">
                  View all comments
                </Button>
              </Link>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</p>

        <form onSubmit={handleComment} className="flex items-center gap-2 border-t pt-3">
          <Input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="border-none focus-visible:ring-0"
          />
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            disabled={!comment.trim()}
            className="text-primary font-semibold"
          >
            Post
          </Button>
        </form>
      </div>
    </Card>
  )
}
