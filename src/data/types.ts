export interface Subtask {
  id: number;
  title: string;
  completed: boolean;
}

export type TaskPriority = "low" | "medium" | "high";
export type TaskCardColor =
    | "default"
    | "yellow"
    | "pink"
    | "blue"
    | "green"
    | "lavender";
export type TaskCardView = "plain" | "lined" | "grid";

export interface Task {
    id: number;
    title: string;
    description: string;
    status: "In Progress" | "Completed" | "Pending";
    deadline: string | null;
    deadlineDate?: string | null;
    subtasks?: Subtask[];
    createdAt?: number;
    completedAt?: number;
    priority?: TaskPriority;
    cardColor?: TaskCardColor;
    cardView?: TaskCardView;
    isPinned?: boolean;
}

export interface User {
    name: string; email: string; phone: string; bio: string; avatar: string;
    birthDate: string; jobTitle: string; location: string; website: string;
}

export type BadgeCategory = "completions" | "speed" | "cleanup" | "specific" | "daily" | "created" | "streak" | "perfect" | "ontime" | "detail" | "social" | "setup" | "collections";

export interface Badge {
    id: number;
    name: string;
    description: string;
    icon: string;
    threshold: number;
    category: BadgeCategory;
}

export interface Notification {
    id: number;
    message: string;
    type: "info" | "success" | "error" | "warning";
}
