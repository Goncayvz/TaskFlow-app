
import { useEffect } from "react"
import { useBadge } from "../context/BadgeContext"
import { useNotification } from "../context/NotificationContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"

function Badges() {
  const { getEarnedBadgesList, BADGES } = useBadge()
  const earnedBadges = getEarnedBadgesList()
  const { clearNotifications } = useNotification()
  const { language, t } = useLanguage()

  useEffect(() => {
    // sayfa açılınca bildirimleri sil
    clearNotifications()
  }, [clearNotifications])

  const categories = {
    completions: {
      name: `🎯 ${t("Tamamlama seviyeleri", "Completion Levels")}`,
      color: "from-blue-900 to-blue-800"
    },
    speed: {
      name: `⚡ ${t("Hız ve verimlilik", "Speed and Efficiency")}`,
      color: "from-yellow-900 to-yellow-800"
    },
    daily: {
      name: `☀️ ${t("Günlük zorluklar", "Daily Challenges")}`,
      color: "from-orange-900 to-orange-800"
    },
    created: {
      name: `📋 ${t("Yaratıcılık", "Creativity")}`,
      color: "from-purple-900 to-purple-800"
    },
    streak: {
      name: `🔥 ${t("Tutarlılık", "Consistency")}`,
      color: "from-red-900 to-red-800"
    },
    cleanup: {
      name: `✨ ${t("Temizlik", "Cleanup")}`,
      color: "from-green-900 to-green-800"
    },
    specific: {
      name: `🎨 ${t("Özel görevler", "Special Tasks")}`,
      color: "from-pink-900 to-pink-800"
    },
    perfect: {
      name: `💯 ${t("Mükemmellik", "Perfection")}`,
      color: "from-indigo-900 to-indigo-800"
    },
    ontime: {
      name: `⏰ ${t("Zaman yönetimi", "Time Management")}`,
      color: "from-cyan-900 to-cyan-800"
    },
    detail: {
      name: `🔍 ${t("Dikkat", "Attention")}`,
      color: "from-slate-900 to-slate-800"
    },
    social: {
      name: `🦋 ${t("Sosyal", "Social")}`,
      color: "from-fuchsia-900 to-fuchsia-800"
    },
    setup: {
      name: `🚀 ${t("Başlangıç", "Getting Started")}`,
      color: "from-lime-900 to-lime-800"
    }
  }

  const getBadgesByCategory = (categoryKey: keyof typeof categories) => {
    return BADGES.filter((b) => b.category === categoryKey)
  }

  const isBadgeEarned = (badgeId: number) => {
    return earnedBadges.some((b) => b.id === badgeId)
  }

  return (
    <div className="px-4 py-6 sm:p-8">
      <div className="mb-8" onClick={clearNotifications}>
        <h1 className="mb-2 text-3xl font-bold sm:text-4xl">
          🏆 {t("Rozetler", "Badges")}
        </h1>
        <p className="text-zinc-400">
          {t("Kazanılan", "Earned")}:{" "}
          <span className="text-yellow-400 font-bold">
            {earnedBadges.length}
          </span>{" "}
          / {BADGES.length}
        </p>
      </div>

      {/* Kazanılan Rozetler Hızlı Gösterim */}
      {earnedBadges.length > 0 && (
        <div
          className="mb-8 rounded-lg border border-yellow-700 bg-gradient-to-r from-yellow-900/20 to-yellow-800/20 p-4 sm:p-6"
          onClick={clearNotifications}
        >
          <h2 className="text-xl font-bold text-yellow-400 mb-4">
            ⭐ {t("Kazanılan rozetler", "Earned Badges")}
          </h2>
          <div className="flex flex-wrap gap-3">
            {earnedBadges.map((badge) => (
              <div
                key={badge.id}
                className="flex min-w-0 items-center gap-2 rounded-full border border-yellow-400 bg-yellow-500/10 px-4 py-2"
              >
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <p className="break-words font-semibold text-yellow-300">
                    {localizeBilingualText(badge.name, language)}
                  </p>
                  <p className="break-words text-xs text-yellow-200">
                    {localizeBilingualText(badge.description, language)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kategoriye Göre Rozetler */}
      <div className="space-y-8">
        {Object.entries(categories).map(([categoryKey, categoryInfo]) => {
          const badgesInCategory = getBadgesByCategory(
            categoryKey as keyof typeof categories
          )
          const earnedInCategory = badgesInCategory.filter((b) =>
            isBadgeEarned(b.id)
          )

          return (
            <div
              key={categoryKey}
              className="rounded-lg overflow-hidden border border-zinc-800"
            >
              <div
                className={`bg-gradient-to-r ${categoryInfo.color} p-4 border-b border-zinc-700`}
              >
                <h3 className="flex flex-wrap items-center gap-2 text-base font-bold sm:text-lg">
                  {categoryInfo.name}
                  <span className="ml-auto text-sm bg-black/30 px-3 py-1 rounded-full">
                    {earnedInCategory.length} / {badgesInCategory.length}
                  </span>
                </h3>
              </div>

              <div className="bg-zinc-900 p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {badgesInCategory.map((badge) => (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        isBadgeEarned(badge.id)
                          ? "border-yellow-500 bg-yellow-500/10"
                          : "border-zinc-700 bg-zinc-800/50 opacity-40"
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div
                          className={`text-4xl ${
                            isBadgeEarned(badge.id) ? "" : "grayscale"
                          }`}
                        >
                          {badge.icon}
                        </div>
                        {isBadgeEarned(badge.id) && (
                          <div className="text-yellow-400 text-xl">✓</div>
                        )}
                      </div>
                      <h4 className="break-words font-bold text-white">
                        {localizeBilingualText(badge.name, language)}
                      </h4>
                      <p className="break-words text-sm text-zinc-400">
                        {localizeBilingualText(badge.description, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* İstatistikler */}
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
          <h3 className="text-zinc-400 mb-2">
            {t("Toplam rozet", "Total Badges")}
          </h3>
          <p className="text-4xl font-bold text-yellow-400">
            {BADGES.length}
          </p>
        </div>
        <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
          <h3 className="text-zinc-400 mb-2">
            {t("Kalan rozet", "Remaining Badges")}
          </h3>
          <p className="text-4xl font-bold text-blue-400">
            {BADGES.length - earnedBadges.length}
          </p>
        </div>
      </div>
    </div>
  )
}

export default Badges
