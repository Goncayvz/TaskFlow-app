import { useEffect, useState } from "react"
import type { Badge, BadgeCategory } from "../data/types"
import { useBadge } from "../context/BadgeContext"
import { useNotification } from "../context/NotificationContext"
import { useProgression } from "../context/ProgressionContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"
import { loadTasks, TASKS_STORAGE_KEY } from "../utils/taskStorage"
import "../styles/badges.css"

type BadgeFilterId =
  | "all"
  | "tasks"
  | "focus"
  | "productivity"
  | "growth"
  | "collections"

type BadgeFilter = {
  id: BadgeFilterId
  labelTr: string
  labelEn: string
  categories: BadgeCategory[] | null
}

type BadgeProgress = {
  current: number
  target: number
  percentage: number
}

const BADGE_FILTERS: BadgeFilter[] = [
  { id: "all", labelTr: "Tümü", labelEn: "All", categories: null },
  {
    id: "tasks",
    labelTr: "Görevler",
    labelEn: "Tasks",
    categories: [
      "completions",
      "created",
      "detail",
      "ontime",
      "cleanup",
      "specific",
    ],
  },
  {
    id: "focus",
    labelTr: "Odaklanma",
    labelEn: "Focus",
    categories: ["streak"],
  },
  {
    id: "productivity",
    labelTr: "Verimlilik",
    labelEn: "Productivity",
    categories: ["speed", "daily", "perfect"],
  },
  {
    id: "growth",
    labelTr: "Kişisel Gelişim",
    labelEn: "Personal Growth",
    categories: ["social", "setup"],
  },
  {
    id: "collections",
    labelTr: "Koleksiyonlar",
    labelEn: "Collections",
    categories: ["collections"],
  },
]

function getBadgeProgress(
  badge: Badge,
  completedCount: number,
  totalCount: number
): BadgeProgress | null {
  if (badge.category === "completions" || badge.category === "speed") {
    const current = Math.min(completedCount, badge.threshold)
    return {
      current,
      target: badge.threshold,
      percentage: Math.round((current / badge.threshold) * 100),
    }
  }

  if (badge.category === "created") {
    const current = Math.min(totalCount, badge.threshold)
    return {
      current,
      target: badge.threshold,
      percentage: Math.round((current / badge.threshold) * 100),
    }
  }

  if (badge.category === "perfect") {
    const target = Math.max(totalCount, 5)
    const current = Math.min(completedCount, target)
    return {
      current,
      target,
      percentage: Math.round((current / target) * 100),
    }
  }

  return null
}

function Badges() {
  const { getEarnedBadgesList, BADGES } = useBadge()
  const { totalEarnedXp } = useProgression()
  const { clearNotifications } = useNotification()
  const { language, t } = useLanguage()
  const [activeFilter, setActiveFilter] = useState<BadgeFilterId>("all")
  const [tasks, setTasks] = useState(loadTasks)

  useEffect(() => {
    clearNotifications()
  }, [clearNotifications])

  useEffect(() => {
    const refreshTasks = (event: StorageEvent) => {
      if (event.key === TASKS_STORAGE_KEY) {
        setTasks(loadTasks())
      }
    }

    window.addEventListener("storage", refreshTasks)
    return () => window.removeEventListener("storage", refreshTasks)
  }, [])

  const earnedBadges = getEarnedBadgesList()
  const earnedBadgeIds = new Set(earnedBadges.map((badge) => badge.id))
  const completedCount = tasks.filter((task) => task.status === "Completed").length
  const lockedCount = BADGES.length - earnedBadges.length
  const completionPercentage = BADGES.length
    ? Math.round((earnedBadges.length / BADGES.length) * 100)
    : 0
  const selectedFilter = BADGE_FILTERS.find(
    (filter) => filter.id === activeFilter
  )
  const visibleBadges = BADGES.filter(
    (badge) =>
      !selectedFilter?.categories ||
      selectedFilter.categories.includes(badge.category)
  )

  return (
    <div className="badges-page">
      <div className="badges-page__content">
        <header className="badges-header">
          <div>
            <p className="badges-eyebrow">
              {t("Başarı koleksiyonu", "Achievement collection")}
            </p>
            <h1 className="badges-title">{t("Rozetlerim", "My Badges")}</h1>
            <p className="badges-subtitle">
              {t(
                "Başarılarınla ilerle, yeni rozetler kazan!",
                "Celebrate your progress and earn new badges!"
              )}
            </p>
          </div>
          <div className="badges-xp" aria-label={t("Toplam XP", "Total XP")}>
            <span className="badges-xp__icon" aria-hidden="true">✦</span>
            <span className="badges-xp__label">{t("Toplam XP", "Total XP")}</span>
            <strong>{totalEarnedXp.toLocaleString(language === "tr" ? "tr-TR" : "en-US")}</strong>
          </div>
        </header>

        <section
          className="badges-stats"
          aria-label={t("Rozet istatistikleri", "Badge statistics")}
        >
          <article className="badges-stat">
            <span className="badges-stat__label">
              {t("Kazanılan rozet", "Badges earned")}
            </span>
            <strong>{earnedBadges.length}</strong>
            <span className="badges-stat__detail">
              {t(`Toplam ${BADGES.length} rozette`, `Out of ${BADGES.length} badges`)}
            </span>
          </article>
          <article className="badges-stat">
            <span className="badges-stat__label">
              {t("Kilitli rozet", "Badges locked")}
            </span>
            <strong>{lockedCount}</strong>
            <span className="badges-stat__detail">
              {t("Keşfedilmeyi bekliyor", "Waiting to be discovered")}
            </span>
          </article>
          <article className="badges-stat">
            <span className="badges-stat__label">
              {t("Tamamlanma oranı", "Completion rate")}
            </span>
            <strong>{completionPercentage}%</strong>
            <span
              className="badges-stat__track"
              role="progressbar"
              aria-label={t("Rozet koleksiyonu tamamlanma oranı", "Badge collection completion")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercentage}
            >
              <span style={{ width: `${completionPercentage}%` }} />
            </span>
          </article>
        </section>

        <section className="badges-collection">
          <div className="badges-collection__heading">
            <div>
              <h2>{t("Rozet koleksiyonu", "Your collection")}</h2>
              <p>
                {t(
                  `${visibleBadges.length} rozet gösteriliyor`,
                  `Showing ${visibleBadges.length} badges`
                )}
              </p>
            </div>
          </div>

          <div
            className="badges-filters"
            role="group"
            aria-label={t("Rozet kategorileri", "Badge categories")}
          >
            {BADGE_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={`badges-filter${activeFilter === filter.id ? " is-active" : ""}`}
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {t(filter.labelTr, filter.labelEn)}
              </button>
            ))}
          </div>

          {visibleBadges.length > 0 ? (
            <div className="badges-grid">
              {visibleBadges.map((badge) => {
                const isEarned = earnedBadgeIds.has(badge.id)
                const progress = getBadgeProgress(
                  badge,
                  completedCount,
                  tasks.length
                )

                return (
                  <article
                    key={badge.id}
                    className={`badge-card${isEarned ? " is-earned" : " is-locked"}`}
                  >
                    <div className="badge-card__top">
                      <span className="badge-card__icon" aria-hidden="true">
                        {badge.icon}
                      </span>
                      <span className="badge-card__status">
                        {isEarned
                          ? t("Kazanıldı", "Earned")
                          : t("Kilitli", "Locked")}
                      </span>
                    </div>

                    <h3 className="badge-card__title">
                      {localizeBilingualText(badge.name, language)}
                    </h3>
                    <div className="badge-card__condition">
                      <span>{t("Kazanılma koşulu", "How to earn")}</span>
                      <p>{localizeBilingualText(badge.description, language)}</p>
                    </div>

                    {progress && (
                      <div className="badge-card__progress">
                        <div className="badge-card__progress-label">
                          <span>{t("İlerleme", "Progress")}</span>
                          <span>
                            {progress.current} / {progress.target}
                          </span>
                        </div>
                        <span
                          className="badge-card__progress-track"
                          role="progressbar"
                          aria-label={`${localizeBilingualText(badge.name, language)} ${t("ilerlemesi", "progress")}`}
                          aria-valuemin={0}
                          aria-valuemax={progress.target}
                          aria-valuenow={progress.current}
                        >
                          <span
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </span>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="badges-empty">
              {t("Bu kategoride rozet bulunmuyor.", "No badges in this category.")}
            </p>
          )}
        </section>
      </div>
    </div>
  )
}

export default Badges
