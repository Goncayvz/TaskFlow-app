import { useEffect, useState } from "react";
import Header from "../components/Header";
import TaskCard from "../components/TaskCard";
import TaskFormModal, { type TaskFormValues } from "../components/TaskFormModal";
import { useBadge } from "../context/BadgeContext";
import { useNotification } from "../context/NotificationContext";
import { localizeBilingualText, useLanguage } from "../context/LanguageContext";
import { useProgression } from "../context/ProgressionContext";
import type { Task } from "../data/types";
import {
  COMPLETED_POMODOROS_STORAGE_KEY,
  COMPLETED_POMODOROS_UPDATED_EVENT,
  getPomodoroStreaks,
  getPomodoroWorkDays,
  loadCompletedPomodoros
} from "../utils/focusHelpers";
import { loadTasks, saveTasks } from "../utils/taskStorage";

function Dashboard() {
  const { checkAndAwardBadges } = useBadge();
  const { addNotification } = useNotification();
  const { language, t } = useLanguage();
  const { totalEarnedXp, availableXp } = useProgression();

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
          description: t("Giriş ve kayıt ekranlarını oluştur", "Build login and register screens"),
          status: "Completed",
          deadline: t("Tamamlandı", "Done")
        }
      ])
  );
  //Subtask management states
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [completedPomodoros, setCompletedPomodoros] = useState(loadCompletedPomodoros)

  const [filter, setFilter] = useState("all");

  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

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
    saveTasks(tasks);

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

  function openCreateTaskModal() {
    setSelectedTask(null);
    setIsTaskFormOpen(true);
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

  function changeTaskStatus(id: number, status: Task["status"]) {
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
    );
  }

  function openEditModal(task: Task) {
    setSelectedTask(task);
  }

  function saveTask(values: TaskFormValues) {
    if (selectedTask) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === selectedTask.id ? { ...task, ...values } : task
        )
      );
    } else {
      const now = Date.now();
      const newTask: Task = {
        id: now,
        ...values,
        status: "In Progress",
        deadline: t("Yeni", "New"),
        createdAt: now,
      };
      setTasks((prev) => [...prev, newTask]);
    }

    setIsTaskFormOpen(false);
    setSelectedTask(null);
  }

  return (
    <div className="task-area-atmosphere relative flex-1 overflow-hidden bg-transparent px-4 py-6 sm:p-8">
      <div className="relative z-10">
        <Header />
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass-card rounded-2xl border border-[var(--theme-border)] p-5">
        <div className="text-3xl mb-2">🔥</div>
        <p className="text-sm text-[var(--theme-text-secondary)]">
          {t("Mevcut Çalışma Serisi", "Current Work Streak")}
        </p>
        <p className="text-3xl font-bold mt-2">
          {currentStreak} {t("gün", "days")}
        </p>
        </div>
        <div className="glass-card rounded-2xl border border-[var(--theme-border)] p-5">
        <div className="text-3xl mb-2">🏆</div>
        <p className="text-sm text-[var(--theme-text-secondary)]">
          {t("En Uzun Çalışma Serisi", "Longest Work Streak")}
        </p>
        <p className="text-3xl font-bold mt-2">
          {longestStreak} {t("gün", "days")}
        </p>
          </div>
          <div className="glass-card rounded-2xl border border-[var(--theme-border)] p-5">
            <div className="mb-2 text-3xl">⭐</div>
            <p className="text-sm text-[var(--theme-text-secondary)]">
              {t("Toplam kazanılan XP", "Total XP Earned")}
            </p>
            <p className="mt-2 text-3xl font-bold">{totalEarnedXp} XP</p>
            <p className="mt-2 text-sm text-[var(--theme-text-secondary)]">
              {t("Kullanılabilir", "Available")}:{" "}
              <span className="font-semibold text-[var(--theme-text-primary)]">{availableXp} XP</span>
            </p>
          </div>
        </div>

        <div className="absolute inset-0 -z-10 bg-transparent" aria-hidden="true" />


        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-[var(--theme-border)] p-5 glass-card sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <h2 className="text-xl font-semibold">{t("Yeni görev ekle", "Add New Task")}</h2>
          <button
            type="button"
            onClick={openCreateTaskModal}
            className="min-h-10 w-full rounded-lg bg-[var(--theme-button)] px-6 py-2 text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-button-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] sm:w-auto"
          >
            {t("Görev ekle", "Add Task")}
          </button>
          </div>

        <div className="mb-8 glass-card rounded-3xl border border-[var(--theme-border)] p-5 sm:p-6">
          <h2 className="mb-4 text-xl font-semibold">{t("Alt görev ekle", "Add Subtask")}</h2>

          <div className="flex flex-col gap-4 sm:flex-row">
            <select
              value={selectedTaskId ?? ""}
              onChange={(event) =>
                setSelectedTaskId(event.target.value ? Number(event.target.value) : null)
              }
              aria-label={t("Ana görev seçin", "Select a parent task")}
              className="min-w-0 flex-1 rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
            >
              <option value="">{t("Ana görev seçin", "Select a parent task")}</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="dashboard-subtask-title">
              {t("Alt görev başlığı", "Subtask title")}
            </label>
            <input
              id="dashboard-subtask-title"
              type="text"
              value={newSubtaskTitle}
              onChange={(event) => setNewSubtaskTitle(event.target.value)}
              placeholder={t("Alt görev başlığı", "Subtask title")}
              className="min-w-0 flex-1 rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-secondary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
            />

            <button
              type="button"
              onClick={addSubtask}
              disabled={selectedTaskId === null || !newSubtaskTitle.trim()}
              className="min-h-10 w-full rounded-lg bg-[var(--theme-button)] px-6 py-2 text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-button-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {t("Alt görev ekle", "Add Subtask")}
            </button>
          </div>
        </div>

        <div className="mb-8 glass-card p-5 sm:p-6 rounded-3xl border border-[var(--theme-border)]">
          <h2 className="text-xl font-semibold mb-4">{t("Görevleri filtrele", "Filter Tasks")}</h2>
          <div className="flex flex-wrap gap-3">
            <button
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className={`rounded-lg px-4 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                filter === "all"
                  ? "bg-[var(--theme-button)] text-[var(--theme-text-primary)] hover:bg-[var(--theme-button-hover)]"
                  : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
              }`}
            >
              {t("Tümü", "All")}
            </button>
            <button
              aria-pressed={filter === "completed"}
              onClick={() => setFilter("completed")}
              className={`rounded-lg px-4 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                filter === "completed"
                  ? "bg-[var(--theme-button)] text-[var(--theme-text-primary)] hover:bg-[var(--theme-button-hover)]"
                  : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
              }`}
            >
              {t("Tamamlandı", "Completed")}
            </button>
            <button
              aria-pressed={filter === "in progress"}
              onClick={() => setFilter("in progress")}
              className={`rounded-lg px-4 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                filter === "in progress"
                  ? "bg-[var(--theme-button)] text-[var(--theme-text-primary)] hover:bg-[var(--theme-button-hover)]"
                  : "bg-[var(--theme-surface-secondary)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)] hover:text-[var(--theme-text-primary)]"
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
              priority={task.priority}
              cardColor={task.cardColor}
              cardView={task.cardView}
              isPinned={task.isPinned}
              onDelete={() => deleteTask(task.id)}
              onStatusChange={(status) => changeTaskStatus(task.id, status)}
              onEdit={() => openEditModal(task)}
              onToggleSubtask={(subtaskId) => toggleSubtask(task.id, subtaskId)}
              onDeleteSubtask={(subtaskId) => deleteSubtask(task.id, subtaskId)}
            />
          ))}
        </div>

        <TaskFormModal
          isOpen={isTaskFormOpen || selectedTask !== null}
          mode={selectedTask ? "edit" : "create"}
          task={selectedTask}
          onClose={() => {
            setIsTaskFormOpen(false);
            setSelectedTask(null);
          }}
          onSave={saveTask}
        />
      </div>
    </div>
  );
}

export default Dashboard;
