"use client"

import Link from "next/link"
import { useAuth } from "@/frontend/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Home, Search, Heart, PlusSquare, LogOut } from "lucide-react"
import { usePathname } from "next/navigation"
import { CreatePostDialog } from "./create-post-dialog"
import { useState } from "react"

export function Header() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [showCreatePost, setShowCreatePost] = useState(false)

  if (!user) return null

  const isActive = (path: string) => pathname === path

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-2xl font-bold text-transparent">
              Instagram
            </div>
          </Link>

          <nav className="flex items-center gap-6">
            <Link href="/">
              <Button variant="ghost" size="icon" className={isActive("/") ? "text-primary" : ""}>
                <Home className="h-6 w-6" />
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="ghost" size="icon" className={isActive("/explore") ? "text-primary" : ""}>
                <Search className="h-6 w-6" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={() => setShowCreatePost(true)}>
              <PlusSquare className="h-6 w-6" />
            </Button>
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className={isActive("/notifications") ? "text-primary" : ""}>
                <Heart className="h-6 w-6" />
              </Button>
            </Link>
            <Link href={`/profile/${user.id}`}>
              <Avatar
                className={`h-8 w-8 cursor-pointer ring-2 ${isActive(`/profile/${user.id}`) ? "ring-primary" : "ring-transparent"}`}
              >
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.username} />
                <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </Link>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-6 w-6" />
            </Button>
          </nav>
        </div>
      </header>

      <CreatePostDialog open={showCreatePost} onOpenChange={setShowCreatePost} />
    </>
  )
}
