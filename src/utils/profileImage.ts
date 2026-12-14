import type { User } from "../data/types"

export const MAX_PROFILE_IMAGE_SIZE_BYTES = 2 * 1024 * 1024
export const PROFILE_IMAGE_SIZE = 512

const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"])

export type ProfileImageErrorCode =
  | "unsupported-type"
  | "file-too-large"
  | "processing-failed"

export class ProfileImageError extends Error {
  constructor(public readonly code: ProfileImageErrorCode) {
    super(code)
    this.name = "ProfileImageError"
  }
}

export function getProfileImageErrorCode(
  file: Pick<File, "type" | "size">
): ProfileImageErrorCode | null {
  if (!supportedImageTypes.has(file.type.toLowerCase())) {
    return "unsupported-type"
  }

  if (file.size > MAX_PROFILE_IMAGE_SIZE_BYTES) {
    return "file-too-large"
  }

  return null
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Unable to read image file"))
    reader.onabort = () => reject(new Error("Image file reading was interrupted"))
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
      } else {
        reject(new Error("Image file did not produce a data URL"))
      }
    }
    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to decode image file"))
    image.src = source
  })
}

export async function createProfileAvatarImage(file: File): Promise<string> {
  const validationError = getProfileImageErrorCode(file)
  if (validationError) throw new ProfileImageError(validationError)

  try {
    const image = await loadImage(await readFileAsDataUrl(file))
    const sourceSize = Math.min(image.naturalWidth, image.naturalHeight)
    if (sourceSize < 1) throw new Error("Image has invalid dimensions")

    const canvas = document.createElement("canvas")
    canvas.width = PROFILE_IMAGE_SIZE
    canvas.height = PROFILE_IMAGE_SIZE

    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas is unavailable")

    context.drawImage(
      image,
      (image.naturalWidth - sourceSize) / 2,
      (image.naturalHeight - sourceSize) / 2,
      sourceSize,
      sourceSize,
      0,
      0,
      PROFILE_IMAGE_SIZE,
      PROFILE_IMAGE_SIZE
    )

    const webpImage = canvas.toDataURL("image/webp", 0.82)
    if (webpImage.startsWith("data:image/webp;base64,")) return webpImage

    const jpegImage = canvas.toDataURL("image/jpeg", 0.85)
    if (!jpegImage.startsWith("data:image/jpeg;base64,")) {
      throw new Error("Canvas could not encode the image")
    }
    return jpegImage
  } catch {
    throw new ProfileImageError("processing-failed")
  }
}

export function getProfileCompletion(user: Pick<User, "name" | "email" | "avatar">) {
  const fields = [user.name, user.email, user.avatar]
  const completedFields = fields.filter((value) => value.trim().length > 0).length

  return {
    completedFields,
    totalFields: fields.length,
    percentage: Math.round((completedFields / fields.length) * 100)
  }
}
