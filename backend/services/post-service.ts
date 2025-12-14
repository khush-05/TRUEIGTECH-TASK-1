import { dataStore } from "../database/data-store"
import type { Post, Comment } from "../types"

export const postService = {
  getAllPosts(): Post[] {
    return dataStore.getAllPosts()
  },

  getPostById(postId: string): Post | null {
    return dataStore.getPost(postId)
  },

  getPostsByUserId(userId: string): Post[] {
    return dataStore.getUserPosts(userId)
  },

  getFeedPosts(userId: string, following: string[]): Post[] {
    return dataStore.getFeedPosts(userId)
  },

  createPost(userId: string, imageUrl: string, caption: string): Post {
    return dataStore.createPost(userId, imageUrl, caption)
  },

  toggleLike(postId: string, userId: string): { liked: boolean; likesCount: number; post: Post } {
    const post = dataStore.toggleLike(postId, userId)
    return {
      liked: post.likes.includes(userId),
      likesCount: post.likes.length,
      post,
    }
  },

  deletePost(postId: string, userId: string): boolean {
    return dataStore.deletePost(postId)
  },
}

export const commentService = {
  getCommentsByPostId(postId: string): Comment[] {
    return dataStore.getComments(postId)
  },

  createComment(postId: string, userId: string, text: string): Comment {
    return dataStore.addComment(postId, userId, text)
  },
}
