import { describe, expect, it } from "vitest"
import type { User } from "../data/types"
import {
  getProfileCompletion,
  getProfileImageErrorCode,
  MAX_PROFILE_IMAGE_SIZE_BYTES
} from "./profileImage"

describe("profile image validation", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])(
    "accepts %s files up to the size limit",
    (type) => {
      expect(
        getProfileImageErrorCode({
          type,
          size: MAX_PROFILE_IMAGE_SIZE_BYTES
        })
      ).toBeNull()
    }
  )

  it("rejects unsupported image types", () => {
    expect(
      getProfileImageErrorCode({ type: "image/gif", size: 100 })
    ).toBe("unsupported-type")
  })

  it("rejects files larger than 2 MB", () => {
    expect(
      getProfileImageErrorCode({
        type: "image/png",
        size: MAX_PROFILE_IMAGE_SIZE_BYTES + 1
      })
    ).toBe("file-too-large")
  })
})

describe("profile completion", () => {
  const user: User = {
    name: "Alex Morgan",
    email: "alex@example.test",
    avatar: "🧑‍🎨",
    phone: "",
    location: "",
    birthDate: "",
    website: "",
    jobTitle: "",
    bio: ""
  }

  it("does not count optional or legacy profile fields", () => {
    expect(getProfileCompletion(user)).toEqual({
      completedFields: 2,
      totalFields: 2,
      percentage: 100
    })
  })

  it("reports incomplete required fields", () => {
    expect(
      getProfileCompletion({ ...user, avatar: "" }).percentage
    ).toBe(50)
  })
})
