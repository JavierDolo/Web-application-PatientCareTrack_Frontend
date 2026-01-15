"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { clearAuth, getUserFromToken } from "@/lib/auth"
import { LogOut, User } from "lucide-react"

export function Navbar() {
  const router = useRouter()
  const user = getUserFromToken()

  const handleLogout = () => {
    clearAuth()
    router.push("/")
  }

  return (
    <nav className="border-b bg-cyan-200">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <h1 className="text-xl font-bold">PatientCare Track</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="text-sm font-medium">{user?.username}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </nav>
  )
}