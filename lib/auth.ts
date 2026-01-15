import { jwtDecode } from "jwt-decode"

interface JwtPayload {
  sub: string
  exp: number
  [key: string]: any
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("authToken")
}

export function setUserRole(role: "ADMIN" | "USER"): void {
  if (typeof window === "undefined") return
  localStorage.setItem("userRole", role)
}

export function getUserRole(): "ADMIN" | "USER" | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("userRole") as "ADMIN" | "USER" | null
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token)
  } catch (error) {
    console.error("Failed to decode token:", error)
    return null
  }
}

export function getUserFromToken(): { username: string } | null {
  const token = getAuthToken()
  if (!token) return null

  const decoded = decodeToken(token)
  if (!decoded) return null

  return {
    username: decoded.sub,
  }
}

export function isAdmin(): boolean {
  const role = getUserRole()
  return role === "ADMIN"
}

export function isAuthenticated(): boolean {
  const token = getAuthToken()
  if (!token) return false

  const decoded = decodeToken(token)
  if (!decoded) return false

  // Check if token is expired
  const now = Date.now() / 1000
  return decoded.exp > now
}

export function clearAuth(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem("authToken")
  localStorage.removeItem("userRole")
}