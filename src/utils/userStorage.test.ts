import { describe, expect, it } from "vitest"
import type { User } from "../data/types"
import { persistUserProfile, type UserProfileStorage } from "./userStorage"

class MemoryStorage implements UserProfileStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }
}

describe("persistUserProfile", () => {
  const currentUser: User = {
    name: "Alex Morgan",
    email: "alex@example.test",
    phone: "555-0100",
    bio: "Designer",
    avatar: "🧑‍🎨",
    birthDate: "1995-08-21",
    jobTitle: "Product Designer",
    location: "Portland, OR",
    website: "https://alex.example.test"
  }

  it("persists an uploaded avatar and preserves legacy profile fields", () => {
    const storage = new MemoryStorage()
    const avatar = "data:image/webp;base64,encoded-photo"

    persistUserProfile(currentUser, { avatar }, storage)

    const reloaded = JSON.parse(storage.getItem("user") ?? "null") as User
    expect(reloaded.avatar).toBe(avatar)
    expect(reloaded.phone).toBe(currentUser.phone)
    expect(reloaded.location).toBe(currentUser.location)
    expect(reloaded.birthDate).toBe(currentUser.birthDate)
    expect(reloaded.website).toBe(currentUser.website)
  })

  it("surfaces storage failures so the profile can report them", () => {
    const storage: UserProfileStorage = {
      setItem: () => {
        throw new Error("Storage unavailable")
      }
    }

    expect(() => persistUserProfile(currentUser, { name: "New name" }, storage))
      .toThrow("Storage unavailable")
  })
})
