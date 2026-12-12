
import type { Task } from "../data/types";
import { useLanguage } from "../context/LanguageContext";

type TaskCardProps = Omit<Task, "id"> & {
    onDelete: () => void;
    onToggle: () => void;
    onEdit: () => void;
    onToggleSubtask?: (subtaskId: number) => void;
    onDeleteSubtask?: (subtaskId: number) => void;
};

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
    onDelete,
    onToggle,
    onEdit,
    onToggleSubtask,
    onDeleteSubtask
}: TaskCardProps) {
    const { t } = useLanguage();

    const deadlineInfo = getDeadlineInfo(deadlineDate);

    const completedSubtasks =
        subtasks?.filter((subtask) => subtask.completed).length ?? 0;
    const totalSubtasks = subtasks?.length ?? 0;
    const subtaskProgress =
        totalSubtasks > 0
            ? Math.round((completedSubtasks / totalSubtasks) * 100)
            : 0;

    const localizedStatus =
        status === "Completed"
            ? t("Tamamlandı", "Completed")
            : status === "In Progress"
                ? t("Devam ediyor", "In Progress")
                : t("Bekliyor", "Pending");

    return (
        <div className="glass-card min-w-0 rounded-3xl border border-white/10 p-5">
            <h3 className="mb-2 break-words text-lg font-semibold sm:text-xl">
                {title}
            </h3>

            <p className="mb-4 break-words text-sm text-zinc-400">
                {description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs text-blue-400">
                    {localizedStatus}
                </span>

                <span className="break-words text-sm text-zinc-500">
                    {deadline}
                </span>
            </div>

            {deadlineInfo && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-zinc-400">
                        {deadlineInfo.formatted}
                    </span>

                    {deadlineInfo.isPast && status !== "Completed" && (
                        <span className="text-red-400">
                            {t("Süresi geçti", "Overdue")}
                        </span>
                    )}

                    {deadlineInfo.isToday && (
                        <span className="text-amber-400">
                            {t("Bugün teslim", "Due today")}
                        </span>
                    )}
                </div>
            )}

            {subtasks && subtasks.length > 0 && (
                <div className="mt-4">
                    <h4 className="mb-2 text-sm font-semibold text-zinc-300">
                        {t("Alt Görevler", "Subtasks")}
                    </h4>

                    <div className="space-y-2">
                        {subtasks.map((subtask) => (
                            <div
                                key={subtask.id}
                                className="flex items-center gap-2 text-sm"
                            >
                                <input
                                    type="checkbox"
                                    checked={subtask.completed}
                                    onChange={() =>
                                        onToggleSubtask?.(subtask.id)
                                    }
                                    className="accent-blue-500"
                                />

                                <span
                                    className={
                                        subtask.completed
                                            ? "flex-1 text-zinc-500 line-through"
                                            : "flex-1 text-zinc-300"
                                    }
                                >
                                    {subtask.title}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        onDeleteSubtask?.(subtask.id)
                                    }
                                    className="rounded px-2 py-1 text-red-400 hover:bg-red-500/10"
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

                    <div className="mt-3">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span className="text-zinc-400">
                                {completedSubtasks}/{totalSubtasks}{" "}
                                {t("tamamlandı", "completed")}
                            </span>
                            <span className="font-medium text-zinc-300">
                                {subtaskProgress}%
                            </span>
                        </div>

                        <div
                            role="progressbar"
                            aria-label={t("Alt görev ilerlemesi", "Subtask progress")}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={subtaskProgress}
                            className="h-2 overflow-hidden rounded-full bg-zinc-700"
                        >
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                                style={{ width: `${subtaskProgress}%` }}
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    onClick={onToggle}
                    className="min-h-10 flex-1 rounded-lg bg-green-500 px-4 py-2 text-sm hover:bg-green-600 sm:flex-none"
                >
                    {t("Durumu değiştir", "Toggle Status")}
                </button>

                <button
                    onClick={onEdit}
                    className="min-h-10 flex-1 rounded-lg bg-yellow-500 px-4 py-2 text-sm hover:bg-yellow-600 sm:flex-none"
                >
                    {t("Düzenle", "Edit")}
                </button>

                <button
                    onClick={onDelete}
                    className="min-h-10 flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm hover:bg-red-600 sm:flex-none"
                >
                    {t("Sil", "Delete")}
                </button>
            </div>
        </div>
    );
}

export default TaskCard;
