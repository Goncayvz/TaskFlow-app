import { describe, expect, it } from "vitest"
import { formatTime, getDirectAudioUrl, getYoutubeEmbedUrl } from "./focusHelpers"

describe("YouTube URL helpers", () => {
  it("creates a controllable embed URL for a YouTube watch link", () => {
    const embedUrl = getYoutubeEmbedUrl("https://www.youtube.com/watch?v=abc123")
    const parsedUrl = new URL(embedUrl)

    expect(parsedUrl.pathname).toBe("/embed/abc123")
    expect(parsedUrl.searchParams.get("enablejsapi")).toBe("1")
    expect(parsedUrl.searchParams.get("mute")).toBe("0")
  })

  it("accepts short links and rejects non-YouTube URLs as embeds", () => {
    expect(getYoutubeEmbedUrl("https://youtu.be/abc123")).toContain("/embed/abc123")
    expect(getYoutubeEmbedUrl("https://example.com/video")).toBe("")
  })

  it("keeps direct audio links separate from YouTube links", () => {
    expect(getDirectAudioUrl("https://example.com/audio.mp3")).toBe("https://example.com/audio.mp3")
    expect(getDirectAudioUrl("https://youtu.be/abc123")).toBe("")
  })
})

describe("formatTime", () => {
  it("formats minutes and seconds with leading zeroes", () => {
    expect(formatTime(65)).toBe("01:05")
  })
})
