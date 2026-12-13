import type {
    Subtask,
    Task,
    TaskCardColor,
    TaskCardView,
    TaskPriority,
} from "../data/types";

export const TASKS_STORAGE_KEY = "tasks";

const TASK_STATUSES: Task["status"][] = [
    "In Progress",
    "Completed",
    "Pending",
];

const TASK_PRIORITIES: TaskPriority[] = ["low", "medium", "high"];
const TASK_CARD_COLORS: TaskCardColor[] = [
    "default",
    "yellow",
    "pink",
    "blue",
    "green",
    "lavender",
];
const TASK_CARD_VIEWS: TaskCardView[] = ["plain", "lined", "grid"];

function isTaskStatus(value: unknown): value is Task["status"] {
    return TASK_STATUSES.some((status) => status === value);
}

function isTaskPriority(value: unknown): value is TaskPriority {
    return TASK_PRIORITIES.some((priority) => priority === value);
}

function isTaskCardColor(value: unknown): value is TaskCardColor {
    return TASK_CARD_COLORS.some((color) => color === value);
}

function isTaskCardView(value: unknown): value is TaskCardView {
    return TASK_CARD_VIEWS.some((view) => view === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function normalizeSubtask(value: unknown): Subtask | null {
    if (!isRecord(value)) return null;

    if (
        !isFiniteNumber(value.id) ||
        typeof value.title !== "string" ||
        typeof value.completed !== "boolean"
    ) {
        return null;
    }

    return {
        id: value.id,
        title: value.title,
        completed: value.completed,
    };
}

export function normalizeTask(value: unknown): Task | null {
    if (!isRecord(value)) return null;

    if (
        !isFiniteNumber(value.id) ||
        typeof value.title !== "string" ||
        typeof value.description !== "string"
    ) {
        return null;
    }

    const deadline =
        typeof value.deadline === "string" || value.deadline === null
            ? value.deadline
            : null;

    return {
        id: value.id,
        title: value.title,
        description: value.description,
        status: isTaskStatus(value.status) ? value.status : "Pending",
        deadline,
        ...(typeof value.deadlineDate === "string" ||
        value.deadlineDate === null
            ? { deadlineDate: value.deadlineDate }
            : {}),
        ...(Array.isArray(value.subtasks)
            ? { subtasks: value.subtasks.map(normalizeSubtask).filter(
                  (subtask): subtask is Subtask => subtask !== null
              ) }
            : {}),
        ...(isFiniteNumber(value.createdAt)
            ? { createdAt: value.createdAt }
            : {}),
        ...(isFiniteNumber(value.completedAt)
            ? { completedAt: value.completedAt }
            : {}),
        priority: isTaskPriority(value.priority) ? value.priority : "medium",
        cardColor: isTaskCardColor(value.cardColor)
            ? value.cardColor
            : "default",
        cardView: isTaskCardView(value.cardView) ? value.cardView : "plain",
        isPinned: typeof value.isPinned === "boolean" ? value.isPinned : false,
    };
}

export function normalizeTasks(value: unknown): Task[] {
    if (!Array.isArray(value)) return [];

    return value
        .map(normalizeTask)
        .filter((task): task is Task => task !== null);
}

export function parseTasks(serializedTasks: string | null): Task[] {
    if (serializedTasks === null) return [];

    try {
        const parsed: unknown = JSON.parse(serializedTasks);
        return normalizeTasks(parsed);
    } catch (error) {
        console.error("Task data could not be parsed:", error);
        return [];
    }
}

export function loadTasks(fallbackTasks: Task[] = []): Task[] {
    try {
        const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
        return savedTasks === null
            ? normalizeTasks(fallbackTasks)
            : parseTasks(savedTasks);
    } catch (error) {
        console.error("Task data could not be loaded:", error);
        return [];
    }
}

export function saveTasks(tasks: Task[]): void {
    try {
        localStorage.setItem(
            TASKS_STORAGE_KEY,
            JSON.stringify(normalizeTasks(tasks))
        );
    } catch (error) {
        console.error("Task data could not be saved:", error);
    }
}
