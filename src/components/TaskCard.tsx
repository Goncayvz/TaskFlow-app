
import type { Task } from "../data/types";
import { useLanguage } from "../context/LanguageContext";
import { useProgression } from "../context/ProgressionContext";
import { STORE_ITEMS } from "../data/storeItems";
import "../styles/task-card.css";

type TaskCardProps = Omit<Task, "id"> & {
    onDelete: () => void;
    onStatusChange: (status: Task["status"]) => void;
    onEdit: () => void;
    onToggleSubtask?: (subtaskId: number) => void;
    onDeleteSubtask?: (subtaskId: number) => void;
};

const cardColorClasses = {
    default: "task-card--color-default",
    yellow: "task-card--color-yellow",
    pink: "task-card--color-pink",
    blue: "task-card--color-blue",
    green: "task-card--color-green",
    lavender: "task-card--color-lavender"
} satisfies Record<NonNullable<Task["cardColor"]>, string>;

const cardViewClasses = {
    plain: "task-card--view-plain",
    lined: "task-card--view-lined",
    grid: "task-card--view-grid"
} satisfies Record<NonNullable<Task["cardView"]>, string>;

const priorityClasses = {
    low: "task-card__priority--low",
    medium: "task-card__priority--medium",
    high: "task-card__priority--high"
} satisfies Record<NonNullable<Task["priority"]>, string>;

function isTaskStatus(value: string): value is Task["status"] {
    return value === "Pending" || value === "In Progress" || value === "Completed";
}

function getDeadlineInfo(deadlineDate: string | null | undefined) {
    if (!deadlineDate) return null;

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadlineDate);
    if (!match) return null;

    const [, yearText, monthText, dayText] = match;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    const today = new Date();
    const dateKey = year * 10000 + month * 100 + day;
    const todayKey =
        today.getFullYear() * 10000 +
        (today.getMonth() + 1) * 100 +
        today.getDate();

    return {
        formatted: `${dayText}.${monthText}.${yearText}`,
        isPast: dateKey < todayKey,
        isToday: dateKey === todayKey
    };
}

function TaskCard({
    title,
    description,
    status,
    deadline,
    deadlineDate,
    subtasks,
    priority = "medium",
    cardColor = "default",
    cardView = "plain",
    isPinned = false,
    onDelete,
    onStatusChange,
    onEdit,
    onToggleSubtask,
    onDeleteSubtask
}: TaskCardProps) {
    const { t } = useLanguage();
    const { activeStoreItems } = useProgression();
    const activeCardStyle = STORE_ITEMS.find((item) => item.id === activeStoreItems["card-styles"]);
    const activeTaskLabel = STORE_ITEMS.find((item) => item.id === activeStoreItems["task-labels"]);

    const deadlineInfo = getDeadlineInfo(deadlineDate);

    const completedSubtasks =
        subtasks?.filter((subtask) => subtask.completed).length ?? 0;
    const totalSubtasks = subtasks?.length ?? 0;
    const subtaskProgress =
        totalSubtasks > 0
            ? Math.round((completedSubtasks / totalSubtasks) * 100)
            : 0;

    return (
        <article
            className={`task-card ${cardColorClasses[cardColor]} ${cardViewClasses[cardView]}${activeCardStyle?.visualKey ? ` task-card--skin-${activeCardStyle.visualKey}` : ""}${activeTaskLabel?.visualKey ? ` task-card--labels-${activeTaskLabel.visualKey}` : ""}`}
        >
            <header className="task-card__header">
                <h3 className="task-card__title">{title}</h3>
                <div className="task-card__header-indicators">
                    <span
                        className={`task-card__priority ${priorityClasses[priority]}`}
                    >
                        {priority === "low"
                            ? t("Düşük", "Low")
                            : priority === "high"
                                ? t("Yüksek", "High")
                                : t("Orta", "Medium")}
                    </span>
                    {isPinned && (
                        <span
                            className="task-card__pin"
                            role="img"
                            aria-label={t("Sabitlenmiş görev", "Pinned task")}
                            title={t("Sabitlenmiş görev", "Pinned task")}
                        />
                    )}
                </div>
            </header>

            <p className="task-card__description">
                {description}
            </p>

            <div className="task-card__meta">
                <label className="task-card__status-label">
                    <span className="sr-only">{t("Görev durumu", "Task status")}</span>
                    <select
                        value={status}
                        onChange={(event) => {
                            if (isTaskStatus(event.currentTarget.value)) {
                                onStatusChange(event.currentTarget.value);
                            }
                        }}
                        className={`task-card__status${activeTaskLabel?.visualKey ? ` task-card__status--${activeTaskLabel.visualKey}` : ""}`}
                    >
                        <option value="Pending">{t("Bekliyor", "Pending")}</option>
                        <option value="In Progress">{t("Devam ediyor", "In Progress")}</option>
                        <option value="Completed">{t("Tamamlandı", "Completed")}</option>
                    </select>
                </label>

                <span className="task-card__deadline">
                    {deadline}
                </span>
            </div>

            {deadlineInfo && (
                <div className="task-card__date-info">
                    <span className="task-card__muted">
                        {deadlineInfo.formatted}
                    </span>

                    {deadlineInfo.isPast && status !== "Completed" && (
                        <span className="task-card__overdue">
                            {t("Süresi geçti", "Overdue")}
                        </span>
                    )}

                    {deadlineInfo.isToday && (
                        <span className="task-card__due-today">
                            {t("Bugün teslim", "Due today")}
                        </span>
                    )}
                </div>
            )}

            <div className="task-card__doodles" aria-hidden="true">
                <span className="task-card__doodle task-card__doodle--heart">♡</span>
                <span className="task-card__doodle task-card__doodle--star">✦</span>
                <span className="task-card__doodle task-card__doodle--clip">📎</span>
            </div>

            {subtasks && subtasks.length > 0 && (
                <section className="task-card__subtasks">
                    <h4 className="task-card__section-title">
                        {t("Alt Görevler", "Subtasks")}
                    </h4>

                    <div className="task-card__subtask-list">
                        {subtasks.map((subtask) => (
                            <div
                                key={subtask.id}
                                className="task-card__subtask"
                            >
                                <input
                                    type="checkbox"
                                    checked={subtask.completed}
                                    aria-label={t(
                                        `${subtask.title} tamamlandı olarak işaretle`,
                                        `Mark ${subtask.title} as completed`
                                    )}
                                    onChange={() =>
                                        onToggleSubtask?.(subtask.id)
                                    }
                                    className="task-card__checkbox"
                                />

                                <span
                                    className={
                                        subtask.completed
                                            ? "task-card__subtask-title task-card__subtask-title--completed"
                                            : "task-card__subtask-title"
                                    }
                                >
                                    {subtask.title}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        onDeleteSubtask?.(subtask.id)
                                    }
                                    className="task-card__subtask-delete"
                                    aria-label={t(
                                        "Alt görevi sil",
                                        "Delete subtask"
                                    )}
                                    title={t(
                                        "Alt görevi sil",
                                        "Delete subtask"
                                    )}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="task-card__progress">
                        <div className="task-card__progress-labels">
                            <span className="task-card__muted">
                                {completedSubtasks}/{totalSubtasks}{" "}
                                {t("tamamlandı", "completed")}
                            </span>
                            <span className="task-card__progress-value">
                                {subtaskProgress}%
                            </span>
                        </div>

                        <div
                            role="progressbar"
                            aria-label={t("Alt görev ilerlemesi", "Subtask progress")}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={subtaskProgress}
                            className="task-card__progress-track"
                        >
                            <div
                                className="task-card__progress-fill"
                                style={{ width: `${subtaskProgress}%` }}
                            />
                        </div>
                    </div>
                </section>
            )}

            <div className="task-card__actions">
                <button
                    type="button"
                    onClick={onEdit}
                    className="task-card__action"
                >
                    {t("Düzenle", "Edit")}
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    className="task-card__action task-card__action--delete"
                >
                    {t("Sil", "Delete")}
                </button>
            </div>

        </article>
    );
}

export default TaskCard;
