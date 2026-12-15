import { useState, useEffect } from "react"
import TaskCard from "../components/TaskCard"
import TaskFormModal, { type TaskFormValues } from "../components/TaskFormModal"
import { useBadge } from "../context/BadgeContext"
import { useNotification } from "../context/NotificationContext"
import { localizeBilingualText, useLanguage } from "../context/LanguageContext"
import type { Task } from "../data/types"
import { loadTasks, saveTasks } from "../utils/taskStorage"

function Tasks() {
  const { checkAndAwardBadges } = useBadge()
  const { addNotification } = useNotification()
  const { language, t } = useLanguage()

  const [tasks, setTasks] = useState<Task[]>(() =>
    loadTasks([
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
    ])
  )

  const [isEditing, setIsEditing] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  useEffect(() => {
    saveTasks(tasks)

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

  function changeStatus(id: Task["id"], status: Task["status"]) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id || task.status === status) return task;

        return {
          ...task,
          status,
          completedAt:
            status === "Completed" ? task.completedAt ?? Date.now() : undefined
        };
      })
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
    setIsEditing(true)
  }

  function updateTask(values: TaskFormValues) {
    if (!selectedTask) return

    setTasks((prev) =>
      prev.map((task) =>
        task.id === selectedTask.id
          ? {
              ...task,
              ...values
            }
          : task
      )
    )

    setIsEditing(false)
    setSelectedTask(null)
  }

  return (
    <div className="task-area-atmosphere min-h-screen px-4 py-6 sm:p-8 relative overflow-hidden">
      <h1 className="sr-only">{t("Görevler", "Tasks")}</h1>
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
            priority={task.priority}
            cardColor={task.cardColor}
            cardView={task.cardView}
            isPinned={task.isPinned}
            onDelete={() => deleteTask(task.id)}
            onStatusChange={(status) => changeStatus(task.id, status)}
            onEdit={() => openEditModal(task)}
            onToggleSubtask={(subtaskId) => toggleSubtask(task.id, subtaskId)}
            onDeleteSubtask={(subtaskId) => deleteSubtask(task.id, subtaskId)}
          />
        ))}
      </div>

      <TaskFormModal
        isOpen={isEditing}
        mode="edit"
        task={selectedTask}
        onClose={() => {
          setIsEditing(false)
          setSelectedTask(null)
        }}
        onSave={updateTask}
      />
    </div>
  )
}

export default Tasks



