
import { useMemo } from "react"
import { useBadge } from "../context/BadgeContext"
import { useLanguage } from "../context/LanguageContext"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts"

import type { Task } from "../data/types"

// CHART COLORS
const COLORS = ["#22c55e", "#3b82f6", "#f59e0b"]

// TASK STATUS
const VALID_STATUSES = ["In Progress", "Completed", "Pending"]

// SAFE LOCAL STORAGE
const getStoredTasks = (): Task[] => {
  try {
    const savedTasks = localStorage.getItem("tasks")

    if (!savedTasks) return []

    const parsed: unknown = JSON.parse(savedTasks)

    if (!Array.isArray(parsed)) return []

    return parsed.filter((item): item is Task => {
      if (typeof item !== "object" || item === null) {
        return false
      }

      const task = item as Record<string, unknown>

      return (
        typeof task.id === "number" &&
        typeof task.title === "string" &&
        typeof task.description === "string" &&
        typeof task.status === "string" &&
        VALID_STATUSES.includes(task.status) &&
        typeof task.deadline === "string" &&
        (task.createdAt === undefined ||
          typeof task.createdAt === "number") &&
        (task.completedAt === undefined ||
          typeof task.completedAt === "number")
      )
    })
  } catch {
    return []
  }
}

// COMPLETION COLOR
const getCompletionColor = (rate: number) => {
  if (rate >= 80) return "text-green-500"
  if (rate >= 50) return "text-yellow-500"
  return "text-red-500"
}

function Analytics() {
  const { getEarnedBadgesList } = useBadge()
  const { t } = useLanguage()

  // MAIN STATISTICS
  const stats = useMemo(() => {
    const tasks = getStoredTasks()
    const badges = getEarnedBadgesList()

    const today = new Date().toDateString()

    const completedCount = tasks.filter(
      (task) => task.status === "Completed"
    ).length

    const inProgressCount = tasks.filter(
      (task) => task.status === "In Progress"
    ).length

    const pendingCount = tasks.filter(
      (task) => task.status === "Pending"
    ).length

    const completionRate =
      tasks.length > 0
        ? Math.round((completedCount / tasks.length) * 100)
        : 0

    // TASKS CREATED TODAY
    const createdTodayCount = tasks.filter((task) => {
      if (!task.createdAt) return false

      return (
        new Date(task.createdAt).toDateString() === today
      )
    }).length

    // TASKS COMPLETED TODAY
    const completedTodayCount = tasks.filter((task) => {
      if (!task.completedAt) return false

      return (
        new Date(task.completedAt).toDateString() === today
      )
    }).length

    return {
      totalTasks: tasks.length,
      completedTasks: completedCount,
      inProgressTasks: inProgressCount,
      pendingTasks: pendingCount,
      completionRate,
      badges: badges.length,
      createdToday: createdTodayCount,
      completedToday: completedTodayCount,
      tasks
    }
  }, [getEarnedBadgesList])

  // PIE CHART DATA
  const chartData = useMemo(
    () => [
      {
        name: t("Tamamlandı", "Completed"),
        value: stats.completedTasks
      },
      {
        name: t("Devam ediyor", "In Progress"),
        value: stats.inProgressTasks
      },
      {
        name: t("Bekliyor", "Pending"),
        value: stats.pendingTasks
      }
    ],
    [
      t,
      stats.completedTasks,
      stats.inProgressTasks,
      stats.pendingTasks
    ]
  )

  // LAST 7 DAYS ACTIVITY
  const lineData = useMemo(() => {
    const today = new Date()
    const lastSevenDays = []

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)

      const dateKey = date.toDateString()

      const created = stats.tasks.filter((task) =>
        task.createdAt &&
        new Date(task.createdAt).toDateString() === dateKey
      ).length

      const completed = stats.tasks.filter((task) =>
        task.completedAt &&
        new Date(task.completedAt).toDateString() === dateKey
      ).length

      lastSevenDays.push({
        name: date.toLocaleDateString(
          t("tr-TR", "en-US"),
          {
            day: "numeric",
            month: "short"
          }
        ),
        created,
        completed
      })
    }

    return lastSevenDays
  }, [stats.tasks, t])

  return (
    <div className="px-4 py-6 text-[var(--theme-text-primary)] sm:p-8">

      {/* PAGE TITLE */}
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">
        {t("Analiz Paneli", "Analytics")}
      </h1>

      {/* MAIN STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* TOTAL TASKS */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Toplam görev", "Total Tasks")}
          </h2>

          <p className="text-3xl font-bold sm:text-4xl">
            {stats.totalTasks}
          </p>
        </div>

        {/* COMPLETED TASKS */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Tamamlanan", "Completed")}
          </h2>

          <p className="text-3xl font-bold sm:text-4xl">
            {stats.completedTasks}
          </p>
        </div>

        {/* IN PROGRESS TASKS */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Devam ediyor", "In Progress")}
          </h2>

          <p className="text-3xl font-bold sm:text-4xl">
            {stats.inProgressTasks}
          </p>
        </div>

        {/* COMPLETION RATE */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Başarı oranı", "Completion Rate")}
          </h2>

          <p
            className={`text-3xl font-bold sm:text-4xl ${getCompletionColor(
              stats.completionRate
            )}`}
          >
            {stats.completionRate}%
          </p>
        </div>
      </div>

      {/* TODAY'S STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* CREATED TODAY */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Bugün oluşturulan görevler", "Tasks Created Today")}
          </h2>

          <p className="text-3xl font-bold text-[var(--theme-accent-primary)] sm:text-4xl">
            {stats.createdToday}
          </p>
        </div>

        {/* COMPLETED TODAY */}
        <div className="glass-card rounded-3xl p-6">
          <h2 className="mb-2 text-sm text-[var(--theme-text-secondary)]">
            {t("Bugün tamamlanan görevler", "Tasks Completed Today")}
          </h2>

          <p className="text-3xl font-bold text-green-400 sm:text-4xl">
            {stats.completedToday}
          </p>
        </div>
      </div>

      {/* OVERALL PROGRESS */}
      <div className="glass-card mb-8 rounded-3xl p-6">

        <h3 className="mb-4 text-lg font-semibold">
          {t("Genel ilerleme", "Overall Progress")}
        </h3>

        <div className="h-6 w-full overflow-hidden rounded-full bg-[var(--theme-surface-secondary)]">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-500"
            style={{
              width: `${stats.completionRate}%`
            }}
          ></div>
        </div>

        <p className="mt-3 text-sm text-[var(--theme-text-secondary)]">
          {t(
            `${stats.completedTasks} / ${stats.totalTasks} görev tamamlandı`,
            `${stats.completedTasks} / ${stats.totalTasks} tasks completed`
          )}
        </p>
      </div>

      {/* PIE CHART */}
      <div className="glass-card mb-8 rounded-3xl p-5 sm:p-6">

        <h3 id="task-distribution-title" className="mb-4 text-lg font-semibold">
          {t("Görev dağılımı", "Task Distribution")}
        </h3>

        <div className="analytics-chart h-64 min-w-0 sm:h-72" role="group" aria-labelledby="task-distribution-title" aria-describedby="task-distribution-data">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius="70%"
                label={{ fill: "var(--theme-text-primary)" }}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--theme-surface-secondary)",
                  border: "1px solid var(--theme-border-secondary)",
                  borderRadius: "0.75rem",
                  color: "var(--theme-text-primary)"
                }}
                labelStyle={{ color: "var(--theme-text-secondary)" }}
                itemStyle={{ color: "var(--theme-text-primary)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <table id="task-distribution-data" className="sr-only" aria-describedby="task-distribution-title">
          <caption>{t("Görev dağılımı verileri", "Task distribution data")}</caption>
          <thead><tr><th scope="col">{t("Durum", "Status")}</th><th scope="col">{t("Görev sayısı", "Task count")}</th></tr></thead>
          <tbody>{chartData.map((item) => <tr key={item.name}><th scope="row">{item.name}</th><td>{item.value}</td></tr>)}</tbody>
        </table>
      </div>

      {/* WEEKLY LINE CHART */}
      <div className="glass-card mb-8 rounded-3xl p-5 sm:p-6">

        <h3 id="weekly-activity-title" className="mb-4 text-lg font-semibold">
          {t(
            "Haftalık görev etkinliği",
            "Weekly Task Activity"
          )}
        </h3>

        <div className="analytics-chart h-64 min-w-0 sm:h-72" role="group" aria-labelledby="weekly-activity-title" aria-describedby="weekly-activity-data">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={lineData}
              margin={{
                left: -20,
                right: 12
              }}
            >
              <CartesianGrid
                stroke="var(--theme-border)"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="name"
                tick={{ fill: "var(--theme-text-secondary)", fontSize: 12 }}
                axisLine={{ stroke: "var(--theme-border)" }}
                tickLine={{ stroke: "var(--theme-border)" }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--theme-text-secondary)", fontSize: 12 }}
                axisLine={{ stroke: "var(--theme-border)" }}
                tickLine={{ stroke: "var(--theme-border)" }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--theme-surface-secondary)",
                  border: "1px solid var(--theme-border-secondary)",
                  borderRadius: "0.75rem",
                  color: "var(--theme-text-primary)"
                }}
                labelStyle={{ color: "var(--theme-text-secondary)" }}
                itemStyle={{ color: "var(--theme-text-primary)" }}
                cursor={{ stroke: "var(--theme-accent-primary)" }}
              />

              <Legend
                wrapperStyle={{ color: "var(--theme-text-secondary)" }}
              />

              {/* CREATED TASKS */}
              <Line
                type="monotone"
                dataKey="created"
                name={t(
                  "Oluşturulan görevler",
                  "Created Tasks"
                )}
                stroke="var(--theme-accent-primary)"
                strokeWidth={3}
              />

              {/* COMPLETED TASKS */}
              <Line
                type="monotone"
                dataKey="completed"
                name={t(
                  "Tamamlanan görevler",
                  "Completed Tasks"
                )}
                stroke="#22c55e"
                strokeWidth={3}
              />

            </LineChart>
          </ResponsiveContainer>
        </div>
        <table id="weekly-activity-data" className="sr-only" aria-describedby="weekly-activity-title">
          <caption>{t("Haftalık görev etkinliği verileri", "Weekly task activity data")}</caption>
          <thead><tr><th scope="col">{t("Gün", "Day")}</th><th scope="col">{t("Oluşturulan görevler", "Created tasks")}</th><th scope="col">{t("Tamamlanan görevler", "Completed tasks")}</th></tr></thead>
          <tbody>{lineData.map((item) => <tr key={item.name}><th scope="row">{item.name}</th><td>{item.created}</td><td>{item.completed}</td></tr>)}</tbody>
        </table>
      </div>

      {/* SUMMARY */}
      <div className="glass-card rounded-3xl p-6">

        <h3 className="mb-4 text-lg font-semibold">
          📊 {t("Özet", "Summary")}
        </h3>

        <div className="space-y-3 text-[var(--theme-text-secondary)]">

          {/* COMPLETION RATE */}
          <p>
            • {t("Görevlerin", "Your tasks are")}{" "}

            <span
              className={`font-bold ${getCompletionColor(
                stats.completionRate
              )}`}
            >
              {stats.completionRate}%
            </span>{" "}

            {t("tamamlandı.", "completed.")}
          </p>

          {/* PENDING TASKS */}
          <p>
            • {t(
              "Bekleyen görev sayısı:",
              "Tasks still pending:"
            )}{" "}

            <span className="font-bold text-yellow-400">
              {stats.pendingTasks}
            </span>
          </p>

          {/* IN PROGRESS TASKS */}
          <p>
            • {t(
              "Devam eden görev sayısı:",
              "Tasks in progress:"
            )}{" "}

            <span className="font-bold text-purple-400">
              {stats.inProgressTasks}
            </span>
          </p>

          {/* BADGES */}
          <p>
            •{" "}

            <span className="font-bold text-yellow-400">
              {stats.badges}
            </span>{" "}

            {t("rozet kazandınız.", "badges earned.")} 🏆
          </p>

          {/* TODAY'S ACTIVITY */}
          <p>
            • {t(
              "Bugün oluşturulan görev:",
              "Tasks created today:"
            )}{" "}

            <span className="font-bold text-[var(--theme-accent-primary)]">
              {stats.createdToday}
            </span>
          </p>

          <p>
            • {t(
              "Bugün tamamlanan görev:",
              "Tasks completed today:"
            )}{" "}

            <span className="font-bold text-green-400">
              {stats.completedToday}
            </span>
          </p>

          {/* ALL TASKS COMPLETED */}
          {stats.completionRate === 100 &&
            stats.totalTasks > 0 && (
              <p className="font-bold text-green-400">
                ✨{" "}

                {t(
                  "Tebrikler! Tüm görevleri tamamladınız!",
                  "Congratulations! You completed all tasks!"
                )}
              </p>
            )}

        </div>
      </div>

    </div>
  )
}

export default Analytics
