import { useMemo } from "react"
import { useBadge } from "../context/BadgeContext"
import { useLanguage } from "../context/LanguageContext"

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts"

 const COLORS = ["#22c55e", "#3b82f6"]

  const getCompletionColor = (rate:number) => {
    if (rate >= 80) return "text-green-500"
    if (rate >= 50) return "text-yellow-500"
    return "text-red-500"
  }
function Analytics() {
  const { getEarnedBadgesList } = useBadge()
  const { t } = useLanguage()

  const stats = useMemo(() => {
    const savedTasks = localStorage.getItem("tasks")
    const tasks: import("../data/types").Task[] = savedTasks ? JSON.parse(savedTasks) : []
    const badges = getEarnedBadgesList()

    const today = new Date().toDateString()

    const completedCount = tasks.filter((t) => t.status === "Completed").length
    const inProgressCount = tasks.filter((t) => t.status === "In Progress").length

    const completionRate =
      tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

    const createdTodayCount = tasks.filter((t) => {
      const taskDate = new Date(t.id).toDateString()
      return taskDate === today
    }).length

    const completedTodayCount = tasks.filter((t) => t.status === "Completed").length

    return {
      totalTasks: tasks.length,
      completedTasks: completedCount,
      inProgressTasks: inProgressCount,
      completionRate,
      badges: badges.length,
      createdToday: createdTodayCount,
      completedToday: completedTodayCount,
      tasks
    }
  }, [getEarnedBadgesList])

  //REAL CHART DATA 
const chartData = useMemo(() => [
  { name: t("Tamamlandı", "Completed"), value: stats.completedTasks },
  { name: t("Devam ediyor", "In Progress"), value: stats.inProgressTasks }
], [t, stats.completedTasks, stats.inProgressTasks])
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const
type DayName = (typeof days)[number]
const taskByDay = useMemo(() => {
  const result: Record<DayName, number> = {
    Sun: 0,
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0
  }

  stats.tasks.forEach((task) => {
    const dayIndex = new Date(task.id).getDay()
    const dayName = days[dayIndex]
    result[dayName]++
  })

  return result
}, [stats.tasks])
const dayLabels = useMemo<Record<DayName, string>>(() => ({
  Sun: t("Paz", "Sun"),
  Mon: t("Pzt", "Mon"),
  Tue: t("Sal", "Tue"),
  Wed: t("Çar", "Wed"),
  Thu: t("Per", "Thu"),
  Fri: t("Cum", "Fri"),
  Sat: t("Cmt", "Sat")
}), [t])
const lineData = useMemo(() => {
  return days.map((day) => ({
    name: dayLabels[day],
    tasks: taskByDay[day]
  }))
}, [taskByDay, dayLabels])
  return (
    <div className="px-4 py-6 text-white sm:p-8">
      <h1 className="mb-8 text-2xl font-bold sm:text-3xl">{t("Analiz Paneli", "Analytics")}</h1>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-card bg-gradient-to-br from-blue-900 to-blue-800 p-6 rounded-3xl border border-white/10">
          <h2 className="text-zinc-300 text-sm mb-2">{t("Toplam görev", "Total Tasks")}</h2>
          <p className="text-3xl font-bold sm:text-4xl">{stats.totalTasks}</p>
        </div>

        <div className="glass-card bg-gradient-to-br from-green-900 to-green-800 p-6 rounded-3xl border border-white/10">
          <h2 className="text-zinc-300 text-sm mb-2">{t("Tamamlanan", "Completed")}</h2>
          <p className="text-3xl font-bold sm:text-4xl">{stats.completedTasks}</p>
        </div>

        <div className="glass-card bg-gradient-to-br from-purple-900 to-purple-800 p-6 rounded-3xl border border-white/10">
          <h2 className="text-zinc-300 text-sm mb-2">{t("Devam ediyor", "In Progress")}</h2>
          <p className="text-3xl font-bold sm:text-4xl">{stats.inProgressTasks}</p>
        </div>

        <div className={`glass-card p-6 rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-900 to-yellow-800`}>
          <h2 className="text-zinc-300 text-sm mb-2">{t("Başarı oranı", "Completion Rate")}</h2>
          <p className={`text-3xl font-bold sm:text-4xl ${getCompletionColor(stats.completionRate)}`}>
            {stats.completionRate}%
          </p>
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="glass-card p-6 rounded-3xl border border-white/10 mb-8">
        <h3 className="text-lg font-semibold mb-4">{t("Genel ilerleme", "Overall Progress")}</h3>

        <div className="w-full bg-zinc-800 rounded-full h-6 overflow-hidden">
          <div
            className="bg-gradient-to-r from-green-500 to-green-400 h-full transition-all duration-500"
            style={{ width: `${stats.completionRate}%` }}
          ></div>
        </div>

        <p className="text-zinc-400 text-sm mt-3">
          {t(`${stats.completedTasks} / ${stats.totalTasks} görev tamamlandı`, `${stats.completedTasks} / ${stats.totalTasks} tasks completed`)}
        </p>
      </div>

      {/* PIE CHART (EKLENDİ) */}
      <div className="glass-card mb-8 rounded-3xl border border-white/10 p-5 sm:p-6">
        <h3 className="text-lg font-semibold mb-4">{t("Görev dağılımı", "Task Distribution")}</h3>

        <div className="h-64 min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              outerRadius="70%"
              label
            >
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        </div>
      </div>
      {/* LINE CHART (EKLENDİ) */}
      <div className="glass-card mb-8 rounded-3xl border border-white/10 p-5 sm:p-6">
        <h3 className="text-lg font-semibold mb-4">
          {t("Haftalık görev etkinliği", "Weekly Task Activity")}
        </h3>
        <div className="h-64 min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lineData} margin={{ left: -20, right: 12 }}>
            <CartesianGrid strokeDasharray="3 3"/>
            <XAxis dataKey="name"/>
            <YAxis allowDecimals={false}/>
            <Tooltip/>
            <Line
            type="monotone"
            dataKey="tasks"
            stroke="#3b82f6"
            strokeWidth={3}
            />   
          </LineChart>
        </ResponsiveContainer>
        </div>
      </div>
      {/* SUMMARY */}
      <div className="glass-card p-6 rounded-3xl border border-white/10">
        <h3 className="text-lg font-semibold mb-4">📊 {t("Özet", "Summary")}</h3>

        <div className="space-y-2 text-zinc-300">
          <p>
            • {t("Görevlerin", "Your tasks are")}{" "}
            <span className={`font-bold ${getCompletionColor(stats.completionRate)}`}>
              {stats.completionRate}%
            </span>{" "}
            {t("tamamlandı.", "completed.")}
          </p>

          <p>
            • {t("Bekleyen görev sayısı:", "Tasks still pending:")}{" "}
            <span className="font-bold text-blue-400">
              {stats.totalTasks - stats.completedTasks}
            </span>
          </p>

          <p>
            • <span className="font-bold text-yellow-400">{stats.badges}</span>{" "}
            {t("rozet kazandınız.", "badges earned.")} 🏆
          </p>

          {stats.completionRate === 100 && stats.totalTasks > 0 && (
            <p className="text-green-400 font-bold">
              ✨ {t("Tebrikler! Tüm görevleri tamamladınız!", "Congratulations! You completed all tasks!")}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Analytics

