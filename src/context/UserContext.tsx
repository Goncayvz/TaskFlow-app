/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext, useEffect } from "react"
import type { PropsWithChildren } from "react"
import type { User } from "../data/types"
import { persistUserProfile } from "../utils/userStorage"

const defaultUser: User = {
  name: "Kullanıcı (User)", email: "user@example.com", phone: "+90 XXX XXXX",
  bio: "Ben bir görev yöneticisiyim (I am a task manager)", avatar: "🧑",
  birthDate: "2000-01-01", jobTitle: "Product Designer", location: "Istanbul, TR", website: "https://example.com"
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getStoredUser(): User {
  try {
    const savedUser = localStorage.getItem("user")
    if (!savedUser) return defaultUser

    const parsed: unknown = JSON.parse(savedUser)
    if (!isRecord(parsed)) return defaultUser

    return {
      name: typeof parsed.name === "string" ? parsed.name : defaultUser.name,
      email: typeof parsed.email === "string" ? parsed.email : defaultUser.email,
      phone: typeof parsed.phone === "string" ? parsed.phone : defaultUser.phone,
      bio: typeof parsed.bio === "string" ? parsed.bio : defaultUser.bio,
      avatar: typeof parsed.avatar === "string" ? parsed.avatar : defaultUser.avatar,
      birthDate: typeof parsed.birthDate === "string" ? parsed.birthDate : defaultUser.birthDate,
      jobTitle: typeof parsed.jobTitle === "string" ? parsed.jobTitle : defaultUser.jobTitle,
      location: typeof parsed.location === "string" ? parsed.location : defaultUser.location,
      website: typeof parsed.website === "string" ? parsed.website : defaultUser.website
    }
  } catch {
    return defaultUser
  }
}

type UserContextValue = { user: User; updateUser: (updatedData: Partial<User>) => void }
const UserContext = createContext<UserContextValue | null>(null)

export function UserProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User>(getStoredUser)
  useEffect(() => {
    try {
      localStorage.setItem("user", JSON.stringify(user))
    } catch (error) {
      console.error("Unable to persist user profile", error)
    }
  }, [user])
  function updateUser(updatedData: Partial<User>) {
    const updatedUser = persistUserProfile(user, updatedData, localStorage)
    setUser(updatedUser)
  }
  return <UserContext.Provider value={{ user, updateUser }}>{children}</UserContext.Provider>
}
export function useUser() {
  const context = useContext(UserContext)
  if (!context) throw new Error("useUser must be used within UserProvider")
  return context
}
