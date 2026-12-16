import type { Subtask, Task } from "../data/types";

export function updateTaskSubtasks(
  task: Task,
  subtasks: Subtask[],
  now = Date.now(),
): Task {
  if (subtasks.length === 0) return { ...task, subtasks };

  const allCompleted = subtasks.every((subtask) => subtask.completed);
  if (allCompleted) {
    if (task.status === "Completed") return { ...task, subtasks };
    return { ...task, subtasks, status: "Completed", completedAt: now };
  }

  if (task.status === "Completed") {
    return { ...task, subtasks, status: "In Progress", completedAt: undefined };
  }
  return { ...task, subtasks };
}
