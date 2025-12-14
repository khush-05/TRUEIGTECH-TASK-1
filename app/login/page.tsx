"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/frontend/contexts/auth-context"
import { Instagram, ArrowRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      await login(email, password)
      router.push("/")
    } catch (err: any) {
      setError(err.message || "Login failed")
    }

    setIsLoading(false)
  }

  const handleDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail)
    setPassword("password123")
    setError("")
    setIsLoading(true)

    try {
      await login(demoEmail, "password123")
      router.push("/")
    } catch (err: any) {
      setError(err.message || "Login failed")
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-950 dark:to-gray-900 p-4">
      <div className="w-full max-w-5xl space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-600 to-orange-500 flex items-center justify-center shadow-2xl shadow-purple-500/30">
              <Instagram className="h-11 w-11 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
            Welcome to Pixagram
          </h1>
          <p className="text-muted-foreground mt-3 text-lg">Share moments, connect with friends</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Login Form */}
          <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl">Sign In</CardTitle>
              <CardDescription>Enter your credentials to access your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-xl border border-destructive/20">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>

              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">{"Don't have an account?"}</span>{" "}
                <Link href="/signup" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline">
                  Sign up
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Demo Accounts */}
          <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl">Quick Demo</CardTitle>
              <CardDescription>Try the app instantly with demo accounts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => handleDemoLogin("john@example.com")}
                variant="outline"
                className="w-full justify-start h-auto p-4 hover:bg-purple-50 dark:hover:bg-purple-950/20 border-2"
                disabled={isLoading}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-md">
                    JD
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-base">John Doe</p>
                    <p className="text-xs text-muted-foreground">@johndoe • 234 followers</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Button>

              <Button
                onClick={() => handleDemoLogin("jane@example.com")}
                variant="outline"
                className="w-full justify-start h-auto p-4 hover:bg-pink-50 dark:hover:bg-pink-950/20 border-2"
                disabled={isLoading}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center font-bold text-white shadow-md">
                    JD
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-base">Jane Doe</p>
                    <p className="text-xs text-muted-foreground">@janedoe • 189 followers</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Button>

              <Button
                onClick={() => handleDemoLogin("mike@example.com")}
                variant="outline"
                className="w-full justify-start h-auto p-4 hover:bg-orange-50 dark:hover:bg-orange-950/20 border-2"
                disabled={isLoading}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center font-bold text-white shadow-md">
                    MW
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-base">Mike Wilson</p>
                    <p className="text-xs text-muted-foreground">@mikewilson • 567 followers</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Button>

              <div className="pt-4 border-t space-y-2 mt-4">
                <p className="text-sm font-semibold">Test Real-Time Features</p>
                <ul className="text-xs text-muted-foreground space-y-1.5 ml-1">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-500 mt-0.5">•</span>
                    <span>Open two windows (normal + incognito mode)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-pink-500 mt-0.5">•</span>
                    <span>Login with different accounts in each</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-orange-500 mt-0.5">•</span>
                    <span>Like, comment, follow - see updates instantly!</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
