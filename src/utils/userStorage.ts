import type { User } from "../data/types"

export interface UserProfileStorage {
  setItem(key: string, value: string): void
}

export function persistUserProfile(
  currentUser: User,
  updates: Partial<User>,
  storage: UserProfileStorage
): User {
  const updatedUser = { ...currentUser, ...updates }
  storage.setItem("user", JSON.stringify(updatedUser))
  return updatedUser
}
