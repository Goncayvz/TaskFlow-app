import { useCallback, useEffect, useMemo, useState, useRef } from "react"
import { useNotification } from "../context/NotificationContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"
import {
  COMPLETED_POMODOROS_STORAGE_KEY,
  COMPLETED_POMODOROS_UPDATED_EVENT,
  formatTime,
  getDirectAudioUrl,
  getYoutubeEmbedUrl,
  loadCompletedPomodoros,
  type CompletedPomodoro
} from "../utils/focusHelpers"
import "../styles/focus-mode.css"
import { useProgression } from "../context/ProgressionContext";

type PresetKey = keyof typeof PRESETS
type FocusMode = PresetKey | "custom"
type SoundKey = keyof typeof SOUND_TYPES

type FocusSettings = {
  mode: FocusMode
  workMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  isWorkSession: boolean
  secondsLeft: number
  cycleCount: number
  soundType: SoundKey
  ambientVolume: number
  bgSoundOn: boolean
  youtubeUrl: string
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext
  }
}

const PRESETS = {
  pomodoro: { work: 25, shortBreak: 5, longBreak: 15 },
  quick: { work: 15, shortBreak: 5, longBreak: 10 },
  extended: { work: 50, shortBreak: 10, longBreak: 20 }
}

const WORK_MOTTOS = [
  "Bir adım daha. Devam. (One more step. Keep going.)",
  "Odak = özgürlük. (Focus = freedom.)",
  "Bugün küçük, yarın büyük. (Small today, big tomorrow.)",
  "Sadece 5 dakika daha. (Just 5 more minutes.)",
  "Dikkatini seç, sonucu yaşa. (Choose your attention, live the result.)"
]

const BREAK_MOTTOS = [
  "Nefes al, gevşe. (Breathe and relax.)",
  "Su içmeyi unutma. (Remember to drink water.)",
  "Omuzlarını rahat bırak. (Relax your shoulders.)",
  "Gözlerini dinlendir. (Rest your eyes.)",
  "Harika gidiyorsun. (You are doing great.)"
]

const SOUND_TYPES = {
  warning: { label: "Uyarı (Warning)", key: "warning" },
  work: { label: "Çalışma (Work)", key: "work" },
  break: { label: "Mola (Break)", key: "break" },
  chime: { label: "Chime", key: "chime" },
  soft: { label: "Yumuşak (Soft)", key: "soft" },
  digital: { label: "Dijital", key: "digital" },
  none: { label: "Sessiz (Silent)", key: "none" }
}as const

const formatCompletedTime = (dateString: string, language: "tr" | "en") => {
  try {
    return new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-US", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(dateString))
  } catch {
    return "--:--"
  }
}

const defaultSettings: FocusSettings = {
  mode: "pomodoro",
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  isWorkSession: true,
  secondsLeft: 25 * 60,
  cycleCount: 0,
  soundType: "break",
  ambientVolume: 0.3,
  bgSoundOn: true,

  // YouTube (arka plan sesi) - kullanıcıdan gelen link
  youtubeUrl: ""
}

const loadFocusSettings = (): FocusSettings => {
  if (typeof window === "undefined") return { ...defaultSettings }

  try {
    const saved = localStorage.getItem("focus-settings")
    const parsed: Partial<FocusSettings> = saved ? JSON.parse(saved) as Partial<FocusSettings> : {}

    return {
      ...defaultSettings,
      ...parsed,
      bgSoundOn: typeof parsed.bgSoundOn === "boolean" ? parsed.bgSoundOn : defaultSettings.bgSoundOn,
      youtubeUrl: typeof parsed.youtubeUrl === "string" ? parsed.youtubeUrl : defaultSettings.youtubeUrl
    }
  } catch {
    return { ...defaultSettings }
  }
}

function Focus() {
  const { addNotification } = useNotification()
  const { language, t } = useLanguage()
  const { earnPomodoroXp } = useProgression()
  const initialSettings = loadFocusSettings()

  const [mode, setMode] = useState<FocusMode>(initialSettings.mode)
  const [workMinutes, setWorkMinutes] = useState(initialSettings.workMinutes)
  const [shortBreakMinutes, setShortBreakMinutes] = useState(initialSettings.shortBreakMinutes)
  const [longBreakMinutes, setLongBreakMinutes] = useState(initialSettings.longBreakMinutes)
  const [isWorkSession, setIsWorkSession] = useState(initialSettings.isWorkSession)
  const [secondsLeft, setSecondsLeft] = useState(initialSettings.secondsLeft)
  const [isRunning, setIsRunning] = useState(false)
  const [cycleCount, setCycleCount] = useState(initialSettings.cycleCount)
  const [completedPomodoros, setCompletedPomodoros] = useState<CompletedPomodoro[]>(loadCompletedPomodoros)
  const [customWork, setCustomWork] = useState<number | string>(initialSettings.workMinutes)
  const [customShortBreak, setCustomShortBreak] = useState<number | string>(initialSettings.shortBreakMinutes)
  const [customLongBreak, setCustomLongBreak] = useState<number | string>(initialSettings.longBreakMinutes)
  const [soundType, setSoundType] = useState<SoundKey>(initialSettings.soundType)
  const [ambientVolume, setAmbientVolume] = useState(initialSettings.ambientVolume)
  const [soundOn, setSoundOn] = useState(true)
  const [bgSoundOn, setBgSoundOn] = useState(initialSettings.bgSoundOn)
  const focusStartedAtRef = useRef<number | null>(null)

  // Kept under its existing settings key for compatibility with saved preferences.
  const [youtubeUrl, setYoutubeUrl] = useState(initialSettings.youtubeUrl)
  const [youtubePlaybackRequested, setYoutubePlaybackRequested] = useState(false)

  const ambientAudioRef = useRef<HTMLAudioElement | null>(null)
  const ambientVolumeRafRef = useRef<number | null>(null)
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null)

  useEffect(() => {
    localStorage.setItem(
      "focus-settings",
      JSON.stringify({
        mode,
        workMinutes,
        shortBreakMinutes,
        longBreakMinutes,
        soundType,
        ambientVolume,
        bgSoundOn,
        youtubeUrl
      })
    )
  }, [mode, workMinutes, shortBreakMinutes, longBreakMinutes, soundType, ambientVolume, bgSoundOn, youtubeUrl])

  useEffect(() => {
    localStorage.setItem(COMPLETED_POMODOROS_STORAGE_KEY, JSON.stringify(completedPomodoros))
    window.dispatchEvent(new Event(COMPLETED_POMODOROS_UPDATED_EVENT))
  }, [completedPomodoros])

  const directAudioUrl = useMemo(() => {
    if (!youtubeUrl || typeof window === "undefined") return ""
    return getDirectAudioUrl(youtubeUrl)
  }, [youtubeUrl])

  const youtubeEmbedUrl = useMemo(() => {
    if (typeof window === "undefined") return ""
    const embedUrl = getYoutubeEmbedUrl(youtubeUrl, window.location.origin)
    if (!embedUrl) return ""

    const url = new URL(embedUrl)
    url.searchParams.set("autoplay", youtubePlaybackRequested ? "1" : "0")
    url.searchParams.set("mute", "0")
    return url.toString()
  }, [youtubeUrl, youtubePlaybackRequested])

  useEffect(() => {
    if (!youtubeEmbedUrl) return

    const timeoutId = window.setTimeout(() => {
      const iframe = youtubeIframeRef.current
      if (!iframe?.contentWindow) return

      iframe.contentWindow.postMessage(
        JSON.stringify({
          event: "command",
          func: youtubePlaybackRequested ? "playVideo" : "pauseVideo",
          args: []
        }),
        "https://www.youtube.com"
      )

      if (youtubePlaybackRequested) {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: "command", func: "unMute", args: [] }),
          "https://www.youtube.com"
        )
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: "command", func: "setVolume", args: [Math.round(ambientVolume * 100)] }),
          "https://www.youtube.com"
        )
      }
    }, 350)

    return () => window.clearTimeout(timeoutId)
  }, [youtubeEmbedUrl, youtubePlaybackRequested, ambientVolume])

  useEffect(() => {
    if (!isRunning || !bgSoundOn) {
      stopAmbientSound()
      return
    }

    playAmbientSound()

    return () => {
      if (!isRunning) stopAmbientSound()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, bgSoundOn, directAudioUrl])

  useEffect(() => {
    if (typeof window === "undefined") return
    if (!("Notification" in window)) return
    if (Notification.permission === "default") {
      Notification.requestPermission()
    }
  }, [])

  const endSessionRef = useRef<(() => void) | null>(null)
  const sessionCompletionHandledRef = useRef(false)

  useEffect(() => {
    sessionCompletionHandledRef.current = false
  }, [isWorkSession])

  useEffect(() => {
    if (!isRunning) return

    const timeoutId = setTimeout(() => {
      if (secondsLeft <= 1) {
        endSessionRef.current?.()
        return
      }

      setSecondsLeft(secondsLeft - 1)
    }, 1000)

    return () => clearTimeout(timeoutId)
  }, [isRunning, secondsLeft])

  const sendBrowserNotification = useCallback((message: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return
    if (Notification.permission === "granted") {
      new Notification(message)
    }
  }, [])

  const playTone = useCallback(
    (frequency: number, duration = 0.16, type: OscillatorType = "sine") => {
      if (!soundOn) return
      if (typeof window === "undefined") return

      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        const audioCtx = new AudioContext()
        const oscillator = audioCtx.createOscillator()
        const gainNode = audioCtx.createGain()

        oscillator.type = type
        oscillator.frequency.value = frequency
        oscillator.connect(gainNode)
        gainNode.connect(audioCtx.destination)

        const now = audioCtx.currentTime

        const startGain = 0.0001
        const peakGain = 0.045
        const attack = 0.02
        const release = 0.12

        gainNode.gain.setValueAtTime(startGain, now)
        gainNode.gain.exponentialRampToValueAtTime(peakGain, now + attack)

        oscillator.start(now)
        oscillator.stop(now + duration + release)

        gainNode.gain.setValueAtTime(peakGain, now + Math.max(0, duration))
        gainNode.gain.exponentialRampToValueAtTime(startGain, now + duration + release)

        oscillator.onended = () => {
          try {
            audioCtx.close()
          } catch {
            // ignore
          }
        }
      } catch (error: unknown) {
        console.warn("Ses oynatılamadı", error)
      }
    },
    [soundOn]
  )

  const playSound = useCallback(
    (type: SoundKey) => {
      if (!soundOn) return

      if (type === "warning") {
        playTone(784, 0.11, "sine")
        setTimeout(() => playTone(659, 0.11, "sine"), 120)
        setTimeout(() => playTone(523, 0.14, "sine"), 240)
        return
      }

      if (type === "chime") {
        playTone(1046.5, 0.11, "sine")
        setTimeout(() => playTone(1318.5, 0.11, "sine"), 120)
        setTimeout(() => playTone(1568, 0.14, "sine"), 240)
        return
      }

      if (type === "soft") {
        playTone(440, 0.14, "triangle")
        setTimeout(() => playTone(587.3, 0.18, "sine"), 170)
        return
      }

      if (type === "digital") {
        playTone(880, 0.08, "square")
        setTimeout(() => playTone(1174.7, 0.08, "square"), 110)
        return
      }

      if (type === "work") {
        playTone(440, 0.12, "sine")
        setTimeout(() => playTone(659, 0.14, "sine"), 130)
        return
      }

      if (type === "break") {
        playTone(523, 0.14, "sine")
        setTimeout(() => playTone(659, 0.14, "sine"), 140)
        setTimeout(() => playTone(784, 0.16, "sine"), 280)
        return
      }
    },
    [playTone, soundOn]
  )

  const applyPreset = (presetKey: PresetKey) => {
    const preset = PRESETS[presetKey]
    setMode(presetKey)
    setWorkMinutes(preset.work)
    setShortBreakMinutes(preset.shortBreak)
    setLongBreakMinutes(preset.longBreak)
    setCustomWork(preset.work)
    setCustomShortBreak(preset.shortBreak)
    setCustomLongBreak(preset.longBreak)
    setIsWorkSession(true)
    setMottoIndex(0)
    setSecondsLeft(preset.work * 60)
    setCycleCount(0)
    setIsRunning(false)
  }

  const resetTimer = () => {
    if (isRunning && isWorkSession && focusStartedAtRef.current !== null) {
      const seconds = Math.floor((performance.now() - focusStartedAtRef.current) / 1000)
      if (seconds > 0) {
        const partial: CompletedPomodoro = {
          id: crypto.randomUUID(), completedAt: new Date().toISOString(),
          minutes: seconds / 60,
          mode: mode === "extended" ? "Uzun (Long)" : mode === "quick" ? "Hızlı (Quick)" : mode === "custom" ? "Özel (Custom)" : "Pomodoro",
        }
        setCompletedPomodoros((prev) => [partial, ...prev])
      }
    }
    focusStartedAtRef.current = null
    setSecondsLeft((isWorkSession ? workMinutes : cycleCount >= 4 ? longBreakMinutes : shortBreakMinutes) * 60)
    setIsRunning(false)
  }

  const handleRunningToggle = () => {
    const willStart = !isRunning
    if (willStart && bgSoundOn) {
      setYoutubePlaybackRequested(Boolean(youtubeEmbedUrl))
      playAmbientSound()
    }

    if (!willStart) {
      if (isWorkSession && focusStartedAtRef.current !== null) {
        const seconds = Math.floor((performance.now() - focusStartedAtRef.current) / 1000)
        if (seconds > 0) {
          const partial: CompletedPomodoro = {
            id: crypto.randomUUID(), completedAt: new Date().toISOString(),
            minutes: seconds / 60,
            mode: mode === "extended" ? "Uzun (Long)" : mode === "quick" ? "Hızlı (Quick)" : mode === "custom" ? "Özel (Custom)" : "Pomodoro",
          }
          setCompletedPomodoros((prev) => [partial, ...prev])
        }
      }
      focusStartedAtRef.current = null
      setYoutubePlaybackRequested(false)
      stopAmbientSound()
    } else if (isWorkSession) {
      focusStartedAtRef.current = performance.now()
    }

    setIsRunning(willStart)
  }

  const endSession = useCallback(() => {
    if (sessionCompletionHandledRef.current) return
    sessionCompletionHandledRef.current = true

    if (isWorkSession) {
      focusStartedAtRef.current = null
      const completedAt = new Date().toISOString()
      const completedPomodoro: CompletedPomodoro = {
        id: crypto.randomUUID(),
        completedAt,
        minutes: workMinutes,
        mode: mode === "extended" ? "Uzun (Long)" : mode === "quick" ? "Hızlı (Quick)" : mode === "custom" ? "Özel (Custom)" : "Pomodoro"
      }
      const nextCycle = cycleCount + 1
      const nextBreak = nextCycle >= 4 ? longBreakMinutes : shortBreakMinutes
      const isLongBreak = nextCycle >= 4
      setCompletedPomodoros((prev: CompletedPomodoro[]) =>
        [completedPomodoro, ...prev]
      )
      earnPomodoroXp(completedPomodoro.id, completedPomodoro.minutes)
      setIsWorkSession(false)
      setMottoIndex(0)
      setSecondsLeft(nextBreak * 60)
      setCycleCount(isLongBreak ? 0 : nextCycle)

      const message = isLongBreak ? t("Uzun mola zamanı!", "Long break time!") : t("Kısa mola zamanı!", "Short break time!")
      addNotification(message, "success", 4500)
      sendBrowserNotification(message)
      playSound("break")
    } else {
      setIsWorkSession(true)
      setMottoIndex(0)
      setSecondsLeft(workMinutes * 60)
      addNotification(t("Çalışma zamanı! Odaklanmaya geri dön.", "Work time! Return to focus."), "info", 4500)
      sendBrowserNotification(t("Çalışma zamanı! Odaklanmaya geri dön.", "Work time! Return to focus."))
      playSound("work")
    }
  }, [
    addNotification,
    cycleCount,
    earnPomodoroXp,
    isWorkSession,
    longBreakMinutes,
    mode,
    playSound,
    sendBrowserNotification,
    shortBreakMinutes,
    t,
    workMinutes
  ])

  useEffect(() => {
    endSessionRef.current = endSession
  }, [endSession])

  function stopAmbientSound() {
    setYoutubePlaybackRequested(false)
    if (youtubeIframeRef.current?.contentWindow) {
      youtubeIframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
        "https://www.youtube.com"
      )
    }

    if (!ambientAudioRef.current) return
    ambientAudioRef.current.pause()
    ambientAudioRef.current.currentTime = 0
  }

  const smoothSetAmbientVolume = useCallback((targetVolume: number) => {
    const audio = ambientAudioRef.current
    if (!audio) return

    const now = typeof audio.volume === "number" ? audio.volume : 0
    const target = Math.max(0, Math.min(1, targetVolume))

    if (Math.abs(now - target) < 0.005) {
      audio.volume = target
      return
    }

    const start = performance.now()
    const duration = 220

    if (ambientVolumeRafRef.current) cancelAnimationFrame(ambientVolumeRafRef.current)

    const tick = (t: number) => {
      const elapsed = t - start
      const p = Math.min(1, elapsed / duration)
      const eased = p * p * (3 - 2 * p)
      audio.volume = now + (target - now) * eased
      if (p < 1) ambientVolumeRafRef.current = requestAnimationFrame(tick)
    }

    ambientVolumeRafRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    if (!ambientAudioRef.current) return
    if (!directAudioUrl) return

    const targetVolume = Math.max(0, Math.min(1, ambientVolume))
    smoothSetAmbientVolume(targetVolume)
  }, [ambientVolume, isRunning, directAudioUrl, smoothSetAmbientVolume])

  function playAmbientSound() {
    if (typeof window === "undefined") {
      stopAmbientSound()
      return
    }

    if (youtubeEmbedUrl) {
      setYoutubePlaybackRequested(true)
      return
    }

    if (!directAudioUrl) {
      stopAmbientSound()
      return
    }

    try {
      if (!ambientAudioRef.current) {
        ambientAudioRef.current = new Audio()
        ambientAudioRef.current.loop = true
        ambientAudioRef.current.preload = "auto"
      }

      if (ambientAudioRef.current.src !== directAudioUrl) {
        ambientAudioRef.current.src = directAudioUrl
      }

      const targetVolume = Math.max(0, Math.min(1, ambientVolume))
      ambientAudioRef.current.volume = ambientAudioRef.current.volume || 0.0001
      smoothSetAmbientVolume(targetVolume)
      if (!ambientAudioRef.current.paused) return

      const playPromise = ambientAudioRef.current.play()
      if (playPromise !== undefined) {
        playPromise.catch((error: unknown) => {
          console.warn("Ambient audio playback error", error)
          addNotification(
            t("Ses kaynağı oynatılamadı. Doğrudan ve erişilebilir bir MP3/AAC bağlantısı kullanın.", "The audio source could not be played. Use a direct, accessible MP3/AAC URL."),
            "error",
            5000
          )
        })
      }
    } catch (error: unknown) {
      console.warn("Ambient sound setup error", error)
      addNotification(
        t("Ses kaynağı başlatılamadı.", "The audio source could not be started."),
        "error",
        5000
      )
    }
  }

  const handleCustomSave = () => {
    const newWork = Math.max(1, Number(customWork) || 0)
    const newShort = Math.max(1, Number(customShortBreak) || 0)
    const newLong = Math.max(1, Number(customLongBreak) || 0)
    setWorkMinutes(newWork)
    setShortBreakMinutes(newShort)
    setLongBreakMinutes(newLong)
    setMode("custom")
    setSecondsLeft(newWork * 60)
    setCycleCount(0)
    setIsWorkSession(true)
    setMottoIndex(0)
    setIsRunning(false)
    addNotification(t("Özel süreler kaydedildi.", "Custom durations saved."), "success", 3000)
  }

  const isWarning = isRunning && secondsLeft <= 10
  const sessionLabel = isWorkSession ? t("Çalışma", "Work") : t("Mola", "Break")
  const sessionSubLabel = isWorkSession
    ? t("Tam konsantre ol", "Stay fully focused")
    : t("Rahatlamak için zaman", "Time to relax")

  const [mottoIndex, setMottoIndex] = useState(0)
  const mottos = isWorkSession ? WORK_MOTTOS : BREAK_MOTTOS
  const motto = localizeBilingualText(mottos[mottoIndex % mottos.length], language)

  useEffect(() => {
    if (!isRunning) return
    const intervalId = setInterval(() => {
      setMottoIndex((prev: number) => prev + 1)
    }, 6000)

    return () => clearInterval(intervalId)
  }, [isRunning, isWorkSession])

  const sessionTotalSeconds = isWorkSession
    ? workMinutes * 60
    : (cycleCount >= 4 ? longBreakMinutes : shortBreakMinutes) * 60

  const progress = Math.min(1, Math.max(0, sessionTotalSeconds > 0 ? 1 - secondsLeft / sessionTotalSeconds : 0))

  const ringRadius = 148
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - progress)

  useEffect(() => {
    if (isRunning && isWarning) {
      playSound("warning")
    }
  }, [isRunning, isWarning, playSound])

  return (
    <div
      className={`focus-page px-4 py-6 sm:p-8 min-h-screen overflow-hidden relative text-[var(--theme-text-primary)] ${
        isWorkSession ? "focus-page--work" : "focus-page--break"
      }`}
    >
      {youtubeEmbedUrl && (
        <iframe
          ref={youtubeIframeRef}
          src={youtubeEmbedUrl}
          title="Hidden YouTube background player"
          allow="autoplay; encrypted-media"
          style={{
            position: "fixed",
            width: "1px",
            height: "1px",
            left: "-10px",
            top: "-10px",
            border: 0,
            opacity: 0,
            pointerEvents: "none"
          }}
        />
      )}
      <div className="focus-wave focus-wave--work" aria-hidden="true" />
      <div className={`focus-wave focus-wave--break ${isWorkSession ? "focus-wave--hidden" : ""}`} aria-hidden="true" />
      <div
        className={`focus-mode-animation ${isWorkSession ? "focus-mode-animation--work" : "focus-mode-animation--break"}`}
        aria-hidden="true"
      >
        <span className="focus-mode-dot" />
        <span className="focus-mode-dot focus-mode-dot--secondary" />
      </div>

      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10 relative z-10">
        <section className="glass-card p-5 sm:p-8 rounded-3xl shadow-2xl overflow-hidden">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold">{t("Odaklanma modları", "Focus Modes")}</h1>
              <p className="text-[var(--theme-text-secondary)] mt-2 max-w-2xl text-sm sm:text-base">
                {t(
                  "Pomodoro çalışma ve mola sürelerini özelleştir. Süre bitimine yaklaşınca görsel ve ekran bildirimleri al.",
                  "Customize Pomodoro work and break durations. Get visual and on-screen alerts as time runs out."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-3 text-sm text-[var(--theme-text-secondary)]">
                <input
                  type="checkbox"
                  checked={soundOn}
                  onChange={() => setSoundOn((prev: boolean) => !prev)}
                  className="h-4 w-4 accent-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
                />
                {t("Ses efektleri", "Sound effects")}
              </label>

              <label className="inline-flex items-center gap-2 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-3 text-sm text-[var(--theme-text-secondary)]">
                <input
                  type="checkbox"
                  checked={bgSoundOn}
                  onChange={() => setBgSoundOn((prev: boolean) => !prev)}
                  className="h-4 w-4 accent-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
                />
                {t("Arka plan sesi", "Background sound")}
              </label>

              <div className="flex flex-wrap gap-2 sm:gap-3">
                {(Object.keys(PRESETS) as PresetKey[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={mode === preset}
                    onClick={() => applyPreset(preset)}
                    className={`rounded-2xl px-4 sm:px-5 py-3 text-sm font-semibold transition ${
                      mode === preset
                        ? "bg-[var(--theme-button)] text-[var(--theme-text-primary)] hover:bg-[var(--theme-button-hover)]"
                        : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
                    }`}
                  >
                    {preset === "pomodoro" ? "Pomodoro" : preset === "quick" ? t("Hızlı", "Quick") : t("Uzun", "Long")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="glass-card p-5 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[var(--theme-accent-primary)]">{t(`${sessionLabel} zamanlayıcı`, `${sessionLabel} Timer`)}</p>
                <h2 className="text-3xl sm:text-4xl font-bold mt-3">{formatTime(secondsLeft)}</h2>
              </div>
              <div className="text-right">
                <p className="text-[var(--theme-text-secondary)] text-sm sm:text-base">{sessionSubLabel}</p>
                <span
                  className={`focus-session-badge inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    isWorkSession ? "focus-session-badge--work" : "focus-session-badge--break"
                  }`}
                >
                  {sessionLabel}
                </span>
              </div>
            </div>

            <div className={`focus-timer-card ${isWarning ? "focus-timer-card--warning" : ""}`}>
              <div
                className={`focus-timer-ring ${isWorkSession ? "focus-timer-ring--work" : "focus-timer-ring--break"} ${
                  isRunning ? "focus-timer-ring--running" : ""
                }`}
              >
                <svg className="focus-timer-ring__svg" viewBox="0 0 320 320" width="320" height="320" aria-hidden="true">
                  <defs>
                    <linearGradient id="ringGradientWork" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--theme-accent-primary)" stopOpacity="0.95" />
                      <stop offset="55%" stopColor="var(--theme-button)" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="var(--theme-accent-primary)" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="ringGradientBreak" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--theme-accent-secondary)" stopOpacity="0.95" />
                      <stop offset="55%" stopColor="var(--theme-accent-primary)" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="var(--theme-accent-secondary)" stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  <circle className="focus-timer-ring__track" cx="160" cy="160" r={ringRadius} />
                  <circle
                    className="focus-timer-ring__progress"
                    cx="160"
                    cy="160"
                    r={ringRadius}
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    stroke={`url(#${isWorkSession ? "ringGradientWork" : "ringGradientBreak"})`}
                  />
                </svg>
                <div className="focus-timer-ring__content">
                  <span className="focus-timer-ring__label">{sessionLabel}</span>
                  <span className="focus-timer-ring__motto" key={`${sessionLabel}-${mottoIndex}`}>
                    {motto}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleRunningToggle}
                className="flex-1 sm:flex-none rounded-2xl bg-[var(--theme-button)] px-6 py-3 font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-button-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
              >
                {isRunning ? t("Duraklat", "Pause") : t("Başlat", "Start")}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="flex-1 sm:flex-none rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-primary)] px-6 py-3 text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-control-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
              >
                {t("Sıfırla", "Reset")}
              </button>
              <button
                type="button"
                onClick={handleCustomSave}
                className="focus-save-button flex-1 rounded-2xl border px-6 py-3 font-semibold transition sm:flex-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-secondary)]"
              >
                {t("Ayarları kaydet", "Save Settings")}
              </button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--theme-text-secondary)]">{t("Çalışma süresi", "Work duration")}</p>
                <p className="mt-3 text-3xl font-semibold">{workMinutes} {t("dk", "min")}</p>
              </div>
              <div className="rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--theme-text-secondary)]">{t("Kısa mola", "Short break")}</p>
                <p className="mt-3 text-3xl font-semibold">{shortBreakMinutes} {t("dk", "min")}</p>
              </div>
              <div className="rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--theme-text-secondary)]">{t("Uzun mola", "Long break")}</p>
                <p className="mt-3 text-3xl font-semibold">{longBreakMinutes} {t("dk", "min")}</p>
              </div>
            </div>
            <div className="mt-8 rounded-3xl border border-[var(--theme-border)] bg-[var(--theme-surface-primary)] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--theme-text-primary)]">{t("Tamamlanan Pomodorolar", "Completed Pomodoros")}</h3>
                  <p className="text-sm text-[var(--theme-text-secondary)]">{t("Son odak oturumların burada listelenir.", "Your latest focus sessions are listed here.")}</p>
                </div>
                <span className="rounded-full bg-[var(--theme-control-hover)] px-3 py-1 text-sm font-semibold text-[var(--theme-accent-secondary)]">
                  {completedPomodoros.length} {t("oturum", "sessions")}
                </span>
              </div>

              {completedPomodoros.length > 0 ? (
                <div className="space-y-3">
                  {completedPomodoros.map((pomodoro, index) => (
                    <div
                      key={pomodoro.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--theme-control-hover)] text-sm font-bold text-[var(--theme-accent-primary)]">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--theme-text-primary)]">{localizeBilingualText(pomodoro.mode, language)}</p>
                          <p className="text-sm text-[var(--theme-text-secondary)]">{pomodoro.minutes} {t("dk odak", "min focus")}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-medium text-[var(--theme-text-secondary)]">
                        {formatCompletedTime(pomodoro.completedAt, language)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] px-4 py-6 text-center text-sm text-[var(--theme-text-secondary)]">
                  {t("İlk çalışma oturumunu tamamladığında burada görünecek.", "It will appear here after your first work session.")}
                </div>
              )}
            </div>
          </section>

          <section className="glass-card rounded-3xl p-5 shadow-2xl sm:p-8">
            <h3 className="text-2xl font-semibold mb-4">{t("Özelleştirilebilir süreler", "Custom Durations")}</h3>
            <p className="text-[var(--theme-text-secondary)] mb-6">{t("Kendi çalışma ve mola sürelerini gir.", "Enter your own work and break durations.")}</p>

            <div className="space-y-4 mb-8">
              <label className="block">
                <span className="text-sm text-[var(--theme-text-secondary)]">{t("Çalışma süresi (dakika)", "Work duration (minutes)")}</span>
                <input
                  type="number"
                  min="1"
                  value={customWork}
                  onChange={(e) => setCustomWork(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-3 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                />
              </label>
              <label className="block">
                <span className="text-sm text-[var(--theme-text-secondary)]">{t("Kısa mola (dakika)", "Short break (minutes)")}</span>
                <input
                  type="number"
                  min="1"
                  value={customShortBreak}
                  onChange={(e) => setCustomShortBreak(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-3 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                />
              </label>
              <label className="block">
                <span className="text-sm text-[var(--theme-text-secondary)]">{t("Uzun mola (dakika)", "Long break (minutes)")}</span>
                <input
                  type="number"
                  min="1"
                  value={customLongBreak}
                  onChange={(e) => setCustomLongBreak(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-3 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                />
              </label>
            </div>

            <div className="border-t border-[var(--theme-border)] pt-6">
              <h4 className="text-lg font-semibold mb-3">{t("Ses efektleri", "Sound Effects")}</h4>
              <label className="block mb-4">
                <span className="text-sm text-[var(--theme-text-secondary)]">{t("Bildirim sesi seç", "Choose notification sound")}</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {Object.values(SOUND_TYPES).map((sound) => (
                    <button
                      key={sound.key}
                      type="button"
                      onClick={() => setSoundType(sound.key)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        soundType === sound.key
                          ? "bg-[var(--theme-button)] text-[var(--theme-text-primary)] hover:bg-[var(--theme-button-hover)]"
                          : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
                      }`}
                    >
                      {sound.key === "chime"
                        ? t("Çan sesi", "Chime")
                        : sound.key === "digital"
                          ? t("Dijital", "Digital")
                          : localizeBilingualText(sound.label, language)}
                    </button>
                  ))}
                </div>
              </label>

              <button
                type="button"
                onClick={() => {
                  if (soundOn) playSound(soundType)
                }}
                disabled={!soundOn}
                className={`w-full rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  soundOn
                    ? "bg-[var(--theme-control-hover)] text-[var(--theme-accent-secondary)] hover:bg-[var(--theme-surface-secondary)]"
                    : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] cursor-not-allowed"
                }`}
              >
                🔊 {t("Sesi test et", "Test Sound")}
              </button>
            </div>

            <div className="border-t border-[var(--theme-border)] pt-6 mt-6">
              <h4 className="text-lg font-semibold mb-3">{t("Arka plan sesi", "Background Sound")}</h4>

              <div className="mb-4">
                <span className="text-sm text-[var(--theme-text-secondary)] mb-2 block">{t("YouTube veya doğrudan ses dosyası bağlantısı", "YouTube or direct audio file URL")}</span>
                <p className="mb-2 text-xs text-[var(--theme-text-secondary)]">
                  {t(
                    "YouTube bağlantısı gizli oynatıcıda çalarken doğrudan MP3/AAC bağlantısı da kullanılabilir.",
                    "YouTube links play through a hidden player; direct MP3/AAC URLs are also supported."
                  )}
                </p>
                <input
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full mt-2 px-4 py-2 bg-[var(--theme-select-surface)] border border-[var(--theme-control-border)] rounded-lg text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-secondary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                />

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      const v = youtubeUrl.trim()
                      if (!v) {
                        addNotification(t("Lütfen bir ses URL'si gir.", "Please enter an audio URL."), "error", 3000)
                        return
                      }
                      if (!getYoutubeEmbedUrl(v) && !getDirectAudioUrl(v)) {
                        addNotification(
                          t("Geçerli bir YouTube veya doğrudan MP3/AAC URL'si girin.", "Enter a valid YouTube or direct MP3/AAC URL."),
                          "error",
                          4000
                        )
                        return
                      }
                      setYoutubeUrl(v)
                      addNotification(t("Ses bağlantısı kaydedildi. Zamanlayıcı başlayınca çalacak.", "Audio link saved. It will play when the timer starts."), "success", 3000)
                    }}
                    className="rounded-lg bg-[var(--theme-button)] px-4 py-2 text-sm font-semibold text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-button-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
                  >
                    {t("Uygula", "Apply")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setYoutubeUrl("")}
                    className="rounded-lg bg-[var(--theme-surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--theme-text-secondary)] transition hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
                  >
                    {t("Temizle", "Clear")}
                  </button>
                </div>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!bgSoundOn) {
                      addNotification(t("Arka plan sesi kapalı.", "Background sound is off."), "warning", 2500)
                      return
                    }

                    if (youtubeEmbedUrl) {
                      setYoutubePlaybackRequested(true)
                      return
                    }

                    if (!directAudioUrl) {
                      addNotification(t("Önce YouTube veya doğrudan MP3/AAC URL'si girin.", "Enter a YouTube or direct MP3/AAC URL first."), "warning", 3000)
                      return
                    }

                    playAmbientSound()
                  }}
                  className="rounded-lg bg-[var(--theme-control-hover)] px-4 py-2 text-sm font-semibold text-[var(--theme-accent-primary)] transition hover:bg-[var(--theme-surface-secondary)]"
                >
                  {t("Arka plan sesini test et", "Test Background Audio")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAmbientSound()
                  }}
                  className="rounded-lg bg-[var(--theme-surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--theme-text-secondary)] transition hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
                >
                  {t("Sesi durdur", "Stop Sound")}
                </button>
              </div>

              <label className="mt-5 block rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-secondary)] p-4">
                <span className="mb-3 flex items-center justify-between gap-3 text-sm text-[var(--theme-text-secondary)]">
                  <span>{t("Ses seviyesi", "Volume")}</span>
                  <span className="rounded-full bg-[var(--theme-select-surface)] px-3 py-1 font-semibold text-[var(--theme-accent-primary)]">
                    {Math.round(ambientVolume * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={ambientVolume}
                  onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                  className="focus-volume-slider"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Focus

