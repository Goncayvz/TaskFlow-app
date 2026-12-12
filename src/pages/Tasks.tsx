import { useState, useEffect } from "react"
import TaskCard from "../components/TaskCard"
import { useBadge } from "../context/BadgeContext"
import { useNotification } from "../context/NotificationContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"
import type { Task } from "../data/types"

function Tasks() {
  const { checkAndAwardBadges } = useBadge()
  const { addNotification } = useNotification()
  const { language, t } = useLanguage()

  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem("tasks")
    return savedTasks
      ? JSON.parse(savedTasks)
      : [
          {
            id: 1,
            title: t("UI Tasarım Sistemi", "UI Design System"),
            description: t("Yeniden kullanılabilir arayüz bileşenleri oluştur", "Create reusable UI components"),
            status: "In Progress",
            deadline: t("2 gün kaldı", "2 days left")
          },
          {
            id: 2,
            title: t("Kimlik Doğrulama Sayfası", "Authentication Page"),
            description: t("Giriş sistemi oluştur", "Build login system"),
            status: "Completed",
            deadline: t("Tamamlandı", "Done")
          }
        ]
  })

  const [isEditing, setIsEditing] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editDesc, setEditDesc] = useState("")

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))

    // Rozetleri kontrol et
    const completedCount = tasks.filter(t => t.status === "Completed").length
    const newBadges = checkAndAwardBadges(completedCount, tasks.length)

    // Yeni rozetler kazanıldıysa bildirim göster
    if (newBadges.length > 0) {
      newBadges.forEach((badge) => {
        addNotification(
          t("🎉 Yeni rozet: " + localizeBilingualText(badge.name, language) + "!", "🎉 New badge: " + localizeBilingualText(badge.name, language) + "!"),
          "success",
          4000
        )
      })
    }
  }, [tasks, checkAndAwardBadges, addNotification, language, t])

  function deleteTask(id:Task["id"]) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  function toggleStatus(id: Task["id"]) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "Completed" ? "In Progress" : "Completed" }
          : t
      )
    )
  }

  function toggleSubtask(taskId: number, subtaskId: number) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: (task.subtasks ?? []).map((subtask) =>
                subtask.id === subtaskId
                  ? { ...subtask, completed: !subtask.completed }
                  : subtask
              )
            }
          : task
      )
    )
  }

  function deleteSubtask(taskId: number, subtaskId: number) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: (task.subtasks ?? []).filter(
                (subtask) => subtask.id !== subtaskId
              )
            }
          : task
      )
    )
  }

  function openEditModal(task:Task) {
    setSelectedTask(task)
    setEditTitle(task.title)
    setEditDesc(task.description)
    setIsEditing(true)
  }

  function updateTask() {
    if (!selectedTask) return

    setTasks((prev) =>
      prev.map((task) =>
        task.id === selectedTask.id
          ? {
              ...task,
              title: editTitle,
              description: editDesc
            }
          : task
      )
    )

    setIsEditing(false)
    setSelectedTask(null)
  }

  return (
    <div className="px-4 py-6 sm:p-8 relative overflow-hidden">
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            title={task.title}
            description={task.description}
            status={task.status}
            deadline={task.deadline}
            deadlineDate={task.deadlineDate}
            subtasks={task.subtasks}
            onDelete={() => deleteTask(task.id)}
            onToggle={() => toggleStatus(task.id)}
            onEdit={() => openEditModal(task)}
            onToggleSubtask={(subtaskId) => toggleSubtask(task.id, subtaskId)}
            onDeleteSubtask={(subtaskId) => deleteSubtask(task.id, subtaskId)}
          />
        ))}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4">
          <div className="bg-zinc-900 p-6 rounded-lg w-[92vw] max-w-md border border-white/10">
            <h2 className="text-xl mb-4 font-semibold">{t("Görevi düzenle", "Edit Task")}</h2>

            <input
              className="w-full mb-3 p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder={t("Başlık", "Title")}
            />

            <input
              className="w-full mb-4 p-3 rounded-lg bg-zinc-800 border border-zinc-700 text-white"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder={t("Açıklama", "Description")}
            />

            <div className="flex flex-col sm:flex-row gap-2">
              <button onClick={updateTask} className="bg-green-500 px-4 py-2 rounded w-full sm:w-auto">
                {t("Kaydet", "Save")}
              </button>

              <button
                onClick={() => {
                  setIsEditing(false)
                  setSelectedTask(null)
                }}
                className="bg-red-500 px-4 py-2 rounded w-full sm:w-auto"
              >
                {t("İptal", "Cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks



