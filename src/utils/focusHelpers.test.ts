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

  it("counts only dates with at least one total focused minute", () => {
    const today = new Date()
    const at = localMiddayIso(today)
    const session = (id: string, minutes: number): CompletedPomodoro => ({ ...createSession(at), id, minutes })
    expect(getPomodoroWorkDays([session("59s", 59 / 60)])).toEqual([])
    expect(getPomodoroWorkDays([session("1m", 1)])).toEqual([localDateKey(today)])
    expect(getPomodoroWorkDays([session("2m", 2)])).toEqual([localDateKey(today)])
    expect(getPomodoroWorkDays([session("part-a", 30 / 60), session("part-b", 30 / 60)]))
      .toEqual([localDateKey(today)])
  })

  it("assigns sessions to their local calendar day across midnight", () => {
    const beforeMidnight = new Date(2026, 0, 4, 23, 59, 30).toISOString()
    const afterMidnight = new Date(2026, 0, 5, 0, 0, 30).toISOString()
    const sessions = [
      { ...createSession(beforeMidnight), id: "before", minutes: 0.5 },
      { ...createSession(afterMidnight), id: "after", minutes: 0.5 },
    ]
    expect(getPomodoroWorkDays(sessions)).toEqual([])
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
