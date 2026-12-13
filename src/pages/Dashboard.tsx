import { useEffect, useState } from "react";
import Header from "../components/Header";
import TaskCard from "../components/TaskCard";
import { useBadge } from "../context/BadgeContext";
import { useNotification } from "../context/NotificationContext";
import { localizeBilingualText, useLanguage } from "../context/LanguageContext";
import type { Task } from "../data/types";
import {
  COMPLETED_POMODOROS_STORAGE_KEY,
  COMPLETED_POMODOROS_UPDATED_EVENT,
  getPomodoroStreaks,
  getPomodoroWorkDays,
  loadCompletedPomodoros
} from "../utils/focusHelpers";

function Dashboard() {
  const { checkAndAwardBadges } = useBadge();
  const { addNotification } = useNotification();
  const { language, t } = useLanguage();

  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem("tasks");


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
          description: t("Giriş ve kayıt ekranlarını oluştur", "Build login and register screens"),
          status: "Completed",
          deadline: t("Tamamlandı", "Done")
        }
      ];
  });
  //Subtask management states
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [completedPomodoros, setCompletedPomodoros] = useState(loadCompletedPomodoros)

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDeadlineDate, setNewDeadlineDate] = useState("");
  const [filter, setFilter] = useState("all");

  const [isEditing, setIsEditing] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDeadlineDate, setEditDeadlineDate] = useState("");

  useEffect(() => {
    const refreshPomodoros = () => setCompletedPomodoros(loadCompletedPomodoros());
    const handleStorage = (event: StorageEvent) => {
      if (event.key === COMPLETED_POMODOROS_STORAGE_KEY) refreshPomodoros();
    };

    window.addEventListener(COMPLETED_POMODOROS_UPDATED_EVENT, refreshPomodoros);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(COMPLETED_POMODOROS_UPDATED_EVENT, refreshPomodoros);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const workDays = getPomodoroWorkDays(completedPomodoros);
  const { currentStreak, longestStreak } = getPomodoroStreaks(workDays);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));

    const completedCount = tasks.filter((t) => t.status === "Completed").length;
    const newBadges = checkAndAwardBadges(completedCount, tasks.length);

    if (newBadges.length > 0) {
      newBadges.forEach((badge) => {
        addNotification(
          t("🎉 Yeni rozet: " + localizeBilingualText(badge.name, language) + "!", "🎉 New badge: " + localizeBilingualText(badge.name, language) + "!"),
          "success",
          4000
        );
      });
    }
  }, [tasks, checkAndAwardBadges, addNotification, language, t]);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "completed") return task.status === "Completed";
    if (filter === "in progress") return task.status === "In Progress";
    return true;
  });

  function handleAddTask() {
    if (!newTitle.trim()) return;

    const now = Date.now();

    const newTask: Task = {
      id: now,
      title: newTitle,
      description: newDesc,
      status: "In Progress",
      deadline: t("Yeni", "New"),
      createdAt: now,
      deadlineDate: newDeadlineDate || null,

    };

    setTasks((prev) => [...prev, newTask]);

    setNewTitle("");
    setNewDesc("");
    setNewDeadlineDate("");
  }
  function addSubtask() {
    if (!newSubtaskTitle.trim() || selectedTaskId === null) return;

    const newSubtask = {
      id: Date.now(),
      title: newSubtaskTitle.trim(),
      completed: false
    };

    setTasks((prev) =>
      prev.map((task) =>
        task.id === selectedTaskId
          ? {
            ...task,
            subtasks: [...(task.subtasks ?? []), newSubtask]
          }
          : task
      )
    );

    setNewSubtaskTitle("");
    setSelectedTaskId(null);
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
    );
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
    );
  }

  function deleteTask(id: number) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function toggleTaskStatus(id: number) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;

        const newStatus =
          task.status === "Completed" ? "In Progress" : "Completed";

        return {
          ...task,
          status: newStatus,
          completedAt:
            newStatus === "Completed" ? Date.now() : undefined
        };
      })
    );
  }

  function openEditModal(task: Task) {
    setSelectedTask(task);
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditDeadlineDate(task.deadlineDate ?? "");
    setIsEditing(true);
  }

  function updateTask() {
    if (!selectedTask) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === selectedTask.id
          ? {
            ...task,
            title: editTitle,
            description: editDesc,
            deadlineDate: editDeadlineDate || null
          }
          : task
      )
    );

    setIsEditing(false);
    setSelectedTask(null);
  }

  return (
    <div className="relative flex-1 overflow-hidden bg-transparent px-4 py-6 sm:p-8">
      <div className="relative z-10">
        <Header />
        <div className="grid grid-cols-1 sm:grid-cols-2  gap-4 mb-8">
        <div className="glass-card rounded-2xl border border-white/10 p-5">
        <div className="text-3xl mb-2">🔥</div>
        <p className="text-sm text-zinc-400">
          {t("Mevcut Çalışma Serisi", "Current Work Streak")}
        </p>
        <p className="text-3xl font-bold mt-2">
          {currentStreak} {t("gün", "days")}
        </p>
        </div>
        <div className="glass-card rounded-2xl border border-white/10 p-5">
        <div className="text-3xl mb-2">🏆</div>
        <p className="text-sm text-zinc-400">
          {t("En Uzun Çalışma Serisi", "Longest Work Streak")}
        </p>
        <p className="text-3xl font-bold mt-2">
          {longestStreak} {t("gün", "days")}
        </p>
          </div>
        </div>

        <div className="absolute inset-0 -z-10 bg-transparent" aria-hidden="true" />


        <div className="mb-8 glass-card p-5 sm:p-6 rounded-3xl border border-white/10">
          <h3 className="text-xl font-semibold mb-4">{t("Yeni görev ekle", "Add New Task")}</h3>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder={t("Görev başlığı", "Task Title")}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white"
            />

            <input
              type="text"
              placeholder={t("Görev açıklaması", "Task Description")}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white"
            />

            <input
              type="date"
              value={newDeadlineDate}
              onChange={(e) => setNewDeadlineDate(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white"
            />

            <button
              onClick={handleAddTask}
              className="min-h-10 w-full rounded-lg bg-blue-500 px-6 py-2 sm:w-auto"
            >
              {t("Görev ekle", "Add Task")}
            </button>
          </div>
        </div>

        <div className="mb-8 glass-card rounded-3xl border border-white/10 p-5 sm:p-6">
          <h3 className="mb-4 text-xl font-semibold">{t("Alt görev ekle", "Add Subtask")}</h3>

          <div className="flex flex-col gap-4 sm:flex-row">
            <select
              value={selectedTaskId ?? ""}
              onChange={(event) =>
                setSelectedTaskId(event.target.value ? Number(event.target.value) : null)
              }
              aria-label={t("Ana görev seçin", "Select a parent task")}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white"
            >
              <option value="">{t("Ana görev seçin", "Select a parent task")}</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(event) => setNewSubtaskTitle(event.target.value)}
              placeholder={t("Alt görev başlığı", "Subtask title")}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white"
            />

            <button
              type="button"
              onClick={addSubtask}
              disabled={selectedTaskId === null || !newSubtaskTitle.trim()}
              className="min-h-10 w-full rounded-lg bg-blue-500 px-6 py-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {t("Alt görev ekle", "Add Subtask")}
            </button>
          </div>
        </div>

        <div className="mb-8 glass-card p-5 sm:p-6 rounded-3xl border border-white/10">
          <h3 className="text-xl font-semibold mb-4">{t("Görevleri filtrele", "Filter Tasks")}</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg ${filter === "all" ? "bg-blue-500" : "bg-zinc-700"}`}
            >
              {t("Tümü", "All")}
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-lg ${filter === "completed" ? "bg-blue-500" : "bg-zinc-700"}`}
            >
              {t("Tamamlandı", "Completed")}
            </button>
            <button
              onClick={() => setFilter("in progress")}
              className={`px-4 py-2 rounded-lg ${filter === "in progress" ? "bg-blue-500" : "bg-zinc-700"
                }`}
            >
              {t("Devam ediyor", "In Progress")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              title={task.title}
              description={task.description}
              status={task.status}
              deadline={task.deadline}
              deadlineDate={task.deadlineDate}
              subtasks={task.subtasks}
              onDelete={() => deleteTask(task.id)}
              onToggle={() => toggleTaskStatus(task.id)}
              onEdit={() => openEditModal(task)}
              onToggleSubtask={(subtaskId) => toggleSubtask(task.id, subtaskId)}
              onDeleteSubtask={(subtaskId) => deleteSubtask(task.id, subtaskId)}
            />
          ))}
        </div>

        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6">
            <div className="w-full max-w-md rounded-lg border border-white/10 bg-zinc-900 p-5 sm:p-6">
              <h2 className="text-xl mb-4">{t("Görevi düzenle", "Edit Task")}</h2>

              <input
                className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />

              <input
                className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
              />

              <input
                type="date"
                className="mb-3 w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
                value={editDeadlineDate}
                onChange={(e) => setEditDeadlineDate(e.target.value)}
              />

              <div className="flex flex-col gap-2 sm:flex-row">
                <button onClick={updateTask} className="w-full rounded bg-green-500 px-4 py-2 sm:w-auto">
                  {t("Kaydet", "Save")}
                </button>

                <button
                  onClick={() => {
                    setIsEditing(false);
                    setSelectedTask(null);
                  }}
                  className="w-full rounded bg-red-500 px-4 py-2 sm:w-auto"
                >
                  {t("İptal", "Cancel")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
