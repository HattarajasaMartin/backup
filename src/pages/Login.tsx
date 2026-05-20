import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/authStore"
import api from "@/lib/axios"

type Mode = "login" | "register"

export function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [mode, setMode] = useState<Mode>("login")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      setLoading(true)
      setError(null)

      if (mode === "login") {
        const { data } = await api.post("/login", { email, password })
        login(data.token, data.user)
        navigate("/")
      } else {
        const name = formData.get("name") as string
        const confirmPassword = formData.get("confirmPassword") as string
        if (password !== confirmPassword) {
          setError("Passwords do not match")
          return
        }
        const { data } = await api.post("/register", { name, email, password })
        login(data.token, data.user)
        navigate("/")
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        (mode === "login" ? "Login failed" : "Registration failed")
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function switchMode(next: Mode) {
    setMode(next)
    setError(null)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-sm">
        <CardHeader>
          {/* Tab toggle */}
          <div className="flex rounded-lg border overflow-hidden mb-2">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                mode === "login"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-muted"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                mode === "register"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:bg-muted"
              }`}
            >
              Register
            </button>
          </div>

          <CardTitle>
            {mode === "login" ? "Login to your account" : "Create an account"}
          </CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Enter your email below to login to your account"
              : "Fill in the details below to create your account"}
          </CardDescription>
          <CardAction />
        </CardHeader>

        <form onSubmit={onSubmit}>
          <CardContent>
            <div className="flex flex-col gap-4">
              {/* Name field — register only */}
              {mode === "register" && (
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    required
                  />
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="m@example.com"
                  required
                />
              </div>

              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  {mode === "login" && (
                    
                      href="#"
                      className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                    >
                      Forgot your password?
                    </a>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  name="password"
                  required
                />
              </div>

              {/* Confirm password — register only */}
              {mode === "register" && (
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    required
                  />
                </div>
              )}

              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </CardContent>

          <CardFooter className="flex-col gap-2">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? mode === "login"
                  ? "Logging in..."
                  : "Creating account..."
                : mode === "login"
                ? "Login"
                : "Create Account"}
            </Button>
            <Button variant="outline" className="w-full" type="button">
              {mode === "login" ? "Login with Google" : "Register with Google"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
