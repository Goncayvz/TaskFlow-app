
export const getYoutubeEmbedUrl = (url: string, origin?: string): string => {
  try {
    const parsed = new URL(url.trim())
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "")

    const isYoutubeHost = [
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtube-nocookie.com"
    ].includes(hostname)

    let videoId = ""

    const playlistId =
      isYoutubeHost || hostname === "youtu.be"
        ? parsed.searchParams.get("list") ?? ""
        : ""

    if (isYoutubeHost) {
      videoId =
        parsed.searchParams.get("v") ??
        parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ??
        ""
    } else if (hostname === "youtu.be") {
      videoId = parsed.pathname.split("/")[1] ?? ""
    }

    if (!videoId && !playlistId) return ""

    const embeddablePlaylistId = playlistId.startsWith("RD")
      ? ""
      : playlistId

    const params = new URLSearchParams({
      autoplay: "0",
      mute: "0",
      controls: "1",
      modestbranding: "1",
      enablejsapi: "1",
      playsinline: "1"
    })

    if (embeddablePlaylistId) {
      params.set("listType", "playlist")
      params.set("list", embeddablePlaylistId)
    } else if (videoId) {
      params.set("loop", "1")
      params.set("playlist", videoId)
    }

    if (origin) {
      params.set("origin", origin)
    }

    return `https://www.youtube.com/embed/${videoId || "videoseries"}?${params.toString()}`
  } catch {
    return ""
  }
}

export const getDirectAudioUrl = (url: string): string => {
  const trimmedUrl = url.trim()

  if (!trimmedUrl || getYoutubeEmbedUrl(trimmedUrl)) {
    return ""
  }

  try {
    const parsed = new URL(trimmedUrl)

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return ""
    }

    return trimmedUrl
  } catch {
    return ""
  }
}

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export const COMPLETED_POMODOROS_STORAGE_KEY = "focus-completed-pomodoros"
export const COMPLETED_POMODOROS_UPDATED_EVENT = "focus-completed-pomodoros-updated"

const WORK_MODES = ["Pomodoro", "Hızlı (Quick)", "Uzun (Long)", "Özel (Custom)"] as const

export type CompletedPomodoro = {
  id: string
  completedAt: string
  minutes: number
  mode: (typeof WORK_MODES)[number]
}

const isCompletedPomodoro = (value: unknown): value is CompletedPomodoro => {
  if (typeof value !== "object" || value === null) return false

  const session = value as Record<string, unknown>

  return (
    typeof session.id === "string" &&
    typeof session.completedAt === "string" &&
    !Number.isNaN(Date.parse(session.completedAt)) &&
    typeof session.minutes === "number" &&
    Number.isFinite(session.minutes) &&
    session.minutes > 0 &&
    typeof session.mode === "string" &&
    WORK_MODES.some((mode) => mode === session.mode)
  )
}

export const loadCompletedPomodoros = (): CompletedPomodoro[] => {
  if (typeof window === "undefined") return []

  try {
    const saved = window.localStorage.getItem(COMPLETED_POMODOROS_STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : []

    return Array.isArray(parsed) ? parsed.filter(isCompletedPomodoro) : []
  } catch {
    return []
  }
}

const toLocalDateKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

export const getPomodoroWorkDays = (
  sessions: readonly unknown[]
): string[] => {
  const minutesByDay = new Map<string, number>()
  sessions.filter(isCompletedPomodoro).forEach((session) => {
    const date = new Date(session.completedAt)
    if (Number.isNaN(date.getTime())) return
    const day = toLocalDateKey(date)
    minutesByDay.set(day, (minutesByDay.get(day) ?? 0) + session.minutes)
  })

  return [...minutesByDay]
    .filter(([, minutes]) => minutes >= 1)
    .map(([day]) => day)
    .sort()
}

const isValidDateKey = (day: string): boolean => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!match) return false

  const [, year, month, date] = match.map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, date))

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === date
  )
}

export const getPomodoroStreaks = (
  workDays: readonly string[]
): { currentStreak: number; longestStreak: number } => {
  const sortedWorkDays = [...new Set(workDays.filter(isValidDateKey))].sort()

  if (sortedWorkDays.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  const dates = sortedWorkDays.map((day) => {
    const [year, month, date] = day.split("-").map(Number)
    return Date.UTC(year, month - 1, date)
  })

  let longestStreak = 1
  let streak = 1

  for (let i = 1; i < dates.length; i++) {
    const difference = (dates[i] - dates[i - 1]) / 86400000

    if (difference === 1) {
      streak++
    } else if (difference > 1) {
      streak = 1
    }

    longestStreak = Math.max(longestStreak, streak)
  }

  const today = new Date()
  const todayKey = toLocalDateKey(today)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = toLocalDateKey(yesterday)
  const lastWorkDay = sortedWorkDays[sortedWorkDays.length - 1]
  const isActive = lastWorkDay === todayKey || lastWorkDay === yesterdayKey

  return {
    currentStreak: isActive ? streak : 0,
    longestStreak
  }
}
