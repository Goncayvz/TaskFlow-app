import { describe, expect, it } from "vitest"
import {
  formatTime,
  getDirectAudioUrl,
  getPomodoroStreaks,
  getPomodoroWorkDays,
  getYoutubeEmbedUrl,
  type CompletedPomodoro
} from "./focusHelpers"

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

describe("Pomodoro streak helpers", () => {
  const createSession = (
    completedAt: string,
    mode: CompletedPomodoro["mode"] = "Pomodoro"
  ): CompletedPomodoro => ({
    id: `${completedAt}-${mode}`,
    completedAt,
    minutes: 25,
    mode
  })

  const localDateKey = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const localMiddayIso = (date: Date): string => {
    const localDate = new Date(date)
    localDate.setHours(12, 0, 0, 0)
    return localDate.toISOString()
  }

  it("counts a day once and ignores completed break sessions", () => {
    const today = new Date()
    const sessions = [
      createSession(localMiddayIso(today)),
      createSession(localMiddayIso(today), "Hızlı (Quick)"),
      {
        id: "break",
        completedAt: localMiddayIso(today),
        minutes: 5,
        mode: "Short Break"
      },
      { id: "unfinished", minutes: 25, mode: "Pomodoro" }
    ]

    const workDays = getPomodoroWorkDays(sessions)

    expect(workDays).toEqual([localDateKey(today)])
    expect(getPomodoroStreaks(workDays).currentStreak).toBe(1)
  })

  it("continues a streak through yesterday, but expires it after that", () => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const twoDaysAgo = new Date(today)
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)

    expect(
      getPomodoroStreaks([localDateKey(yesterday), localDateKey(today)]).currentStreak
    ).toBe(2)
    expect(
      getPomodoroStreaks([localDateKey(twoDaysAgo)]).currentStreak
    ).toBe(0)
  })

  it("deduplicates and sorts days before calculating the longest streak", () => {
    expect(getPomodoroStreaks(["2026-01-03", "2026-01-01", "2026-01-02", "2026-01-02"]))
      .toMatchObject({ longestStreak: 3 })
  })
})
