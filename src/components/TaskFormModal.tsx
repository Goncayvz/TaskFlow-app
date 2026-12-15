import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
    Subtask,
    Task,
    TaskCardColor,
    TaskCardView,
    TaskPriority,
} from "../data/types";
import { useLanguage } from "../context/LanguageContext";
import { activateFocusScope } from "../utils/focusScope";

export interface TaskFormValues {
    title: string;
    description: string;
    deadlineDate: string | null;
    subtasks: Subtask[];
    priority: TaskPriority;
    cardColor: TaskCardColor;
    cardView: TaskCardView;
    isPinned: boolean;
}

const CARD_COLOR_OPTIONS = [
    { value: "yellow", nameTr: "Pastel Sarı", nameEn: "Pastel Yellow", swatch: "#fff1b8" },
    { value: "pink", nameTr: "Pastel Pembe", nameEn: "Pastel Pink", swatch: "#f8dce8" },
    { value: "lavender", nameTr: "Pastel Lila", nameEn: "Pastel Lilac", swatch: "#e8ddfb" },
    { value: "green", nameTr: "Mint Yeşili", nameEn: "Mint Green", swatch: "#d8f3e5" },
    { value: "blue", nameTr: "Bebek Mavisi", nameEn: "Baby Blue", swatch: "#d9effc" },
] as const satisfies readonly {
    value: Exclude<TaskCardColor, "default">;
    nameTr: string;
    nameEn: string;
    swatch: string;
}[];

const CARD_VIEW_OPTIONS = [
    { value: "plain", nameTr: "Düz", nameEn: "Plain", previewClass: "task-form__paper-sample--plain" },
    { value: "lined", nameTr: "Çizgili", nameEn: "Lined", previewClass: "task-form__paper-sample--lined" },
    { value: "grid", nameTr: "Kareli", nameEn: "Grid", previewClass: "task-form__paper-sample--grid" },
] as const satisfies readonly {
    value: TaskCardView;
    nameTr: string;
    nameEn: string;
    previewClass: string;
}[];

interface TaskFormModalProps {
    isOpen: boolean;
    mode: "create" | "edit";
    task?: Task | null;
    onClose: () => void;
    onSave: (values: TaskFormValues) => void;
}

function isTaskPriority(value: string): value is TaskPriority {
    return value === "low" || value === "medium" || value === "high";
}

function TaskFormModal({
    isOpen,
    mode,
    task,
    onClose,
    onSave,
}: TaskFormModalProps) {
    const { t } = useLanguage();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [deadlineDate, setDeadlineDate] = useState("");
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);
    const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
    const [priority, setPriority] = useState<TaskPriority>("medium");
    const [cardColor, setCardColor] = useState<TaskCardColor>("yellow");
    const [cardView, setCardView] = useState<TaskCardView>("plain");
    const [isPinned, setIsPinned] = useState(false);
    const dialogRef = useRef<HTMLElement | null>(null);
    const titleInputRef = useRef<HTMLInputElement | null>(null);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen || !dialogRef.current) return;
        return activateFocusScope(dialogRef.current, () => onCloseRef.current(), titleInputRef.current);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        setTitle(task?.title ?? "");
        setDescription(task?.description ?? "");
        setDeadlineDate(task?.deadlineDate ?? "");
        setSubtasks((task?.subtasks ?? []).map((subtask) => ({ ...subtask })));
        setNewSubtaskTitle("");
        setPriority(task?.priority ?? "medium");
        setCardColor(
            task?.cardColor && task.cardColor !== "default"
                ? task.cardColor
                : "yellow"
        );
        setCardView(task?.cardView ?? "plain");
        setIsPinned(task?.isPinned ?? false);
    }, [isOpen, task]);

    function addSubtask() {
        const trimmedTitle = newSubtaskTitle.trim();
        if (!trimmedTitle) return;

        const nextId = Math.max(
            Date.now(),
            ...subtasks.map((subtask) => subtask.id + 1)
        );
        setSubtasks((previous) => [
            ...previous,
            { id: nextId, title: trimmedTitle, completed: false },
        ]);
        setNewSubtaskTitle("");
    }

    function toggleSubtask(subtaskId: number) {
        setSubtasks((previous) =>
            previous.map((subtask) =>
                subtask.id === subtaskId
                    ? { ...subtask, completed: !subtask.completed }
                    : subtask
            )
        );
    }

    function deleteSubtask(subtaskId: number) {
        setSubtasks((previous) =>
            previous.filter((subtask) => subtask.id !== subtaskId)
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!title.trim()) return;

        onSave({
            title,
            description,
            deadlineDate: deadlineDate || null,
            subtasks,
            priority,
            cardColor,
            cardView,
            isPinned,
        });
    }

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--theme-overlay)] px-4 py-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-form-title"
                ref={dialogRef}
                className="glass-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 text-[var(--theme-text-primary)] sm:p-6"
            >
                <h2 id="task-form-title" className="mb-5 text-xl font-semibold">
                    {mode === "create"
                        ? t("Yeni görev ekle", "Add New Task")
                        : t("Görevi düzenle", "Edit Task")}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="block text-sm text-[var(--theme-text-secondary)]">
                        {t("Görev başlığı", "Task Title")}
                        <input
                            ref={titleInputRef}
                            required
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            className="mt-1 w-full rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-secondary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                        />
                    </label>

                    <label className="block text-sm text-[var(--theme-text-secondary)]">
                        {t("Açıklama", "Description")}
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            className="mt-1 w-full resize-y rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-secondary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                        />
                    </label>

                    <label className="block text-sm text-[var(--theme-text-secondary)]">
                        {t("Deadline", "Deadline")}
                        <input
                            type="date"
                            value={deadlineDate}
                            onChange={(event) =>
                                setDeadlineDate(event.target.value)
                            }
                            className="mt-1 w-full rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                        />
                    </label>

                    <section>
                        <h3 className="mb-2 text-sm font-medium text-[var(--theme-text-secondary)]">
                            {t("Alt görevler", "Subtasks")}
                        </h3>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <label className="sr-only" htmlFor="task-form-subtask-title">
                                {t("Alt görev başlığı", "Subtask title")}
                            </label>
                            <input
                                id="task-form-subtask-title"
                                type="text"
                                value={newSubtaskTitle}
                                onChange={(event) =>
                                    setNewSubtaskTitle(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        addSubtask();
                                    }
                                }}
                                placeholder={t(
                                    "Alt görev başlığı",
                                    "Subtask title"
                                )}
                                className="min-w-0 flex-1 rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-4 py-2 text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-secondary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                            />
                            <button
                                type="button"
                                onClick={addSubtask}
                                disabled={!newSubtaskTitle.trim()}
                                className="min-h-10 rounded-lg bg-[var(--theme-button)] px-4 py-2 font-medium text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {t("Alt görev ekle", "Add Subtask")}
                            </button>
                        </div>
                        {subtasks.length > 0 && (
                            <ul className="mt-3 space-y-2">
                                {subtasks.map((subtask) => (
                                    <li
                                        key={subtask.id}
                                        className="flex items-center gap-2 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-primary)] px-3 py-2"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={subtask.completed}
                                            onChange={() =>
                                                toggleSubtask(subtask.id)
                                            }
                                            aria-label={t(
                                                "Alt görevi tamamlandı olarak işaretle",
                                                "Mark subtask as completed"
                                            )}
                                            className="accent-[var(--theme-accent-primary)]"
                                        />
                                        <span
                                            className={`min-w-0 flex-1 break-words text-sm ${
                                                subtask.completed
                                                    ? "text-[var(--theme-text-secondary)] line-through"
                                                    : "text-[var(--theme-text-primary)]"
                                            }`}
                                        >
                                            {subtask.title}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                deleteSubtask(subtask.id)
                                            }
                                            className="rounded px-2 py-1 text-red-400 hover:bg-red-500/10"
                                            aria-label={t(
                                                "Alt görevi sil",
                                                "Delete subtask"
                                            )}
                                        >
                                            ×
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block text-sm text-[var(--theme-text-secondary)]">
                            {t("Öncelik", "Priority")}
                            <select
                                value={priority}
                                onChange={(event) => {
                                    if (isTaskPriority(event.target.value)) {
                                        setPriority(event.target.value);
                                    }
                                }}
                                className="mt-1 w-full rounded-lg border border-[var(--theme-control-border)] bg-[var(--theme-select-surface)] px-3 py-2 text-[var(--theme-text-primary)] outline-none focus:border-[var(--theme-accent-primary)] focus:ring-1 focus:ring-[var(--theme-accent-primary)]"
                            >
                                <option value="low">
                                    {t("Düşük", "Low")}
                                </option>
                                <option value="medium">
                                    {t("Orta", "Medium")}
                                </option>
                                <option value="high">
                                    {t("Yüksek", "High")}
                                </option>
                            </select>
                        </label>

                        <fieldset className="sm:col-span-2">
                            <legend className="mb-2 text-sm text-[var(--theme-text-secondary)]">
                                {t("Kart rengi", "Card color")}
                            </legend>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                                {CARD_COLOR_OPTIONS.map((option) => {
                                    const isSelected = cardColor === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            aria-label={t(option.nameTr, option.nameEn)}
                                            aria-pressed={isSelected}
                                            onClick={() => setCardColor(option.value)}
                                            className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-2 py-2 text-center text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                                                isSelected
                                                    ? "border-[var(--theme-accent-primary)] bg-[var(--theme-control-hover)] text-[var(--theme-text-primary)]"
                                                    : "border-[var(--theme-border)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)]"
                                            }`}
                                        >
                                            <span
                                                className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-sm ${
                                                    isSelected
                                                        ? "border-[var(--theme-accent-primary)] ring-2 ring-[var(--theme-accent-primary)] ring-offset-2 ring-offset-[var(--theme-select-surface)]"
                                                        : "border-white/70"
                                                }`}
                                                style={{ backgroundColor: option.swatch }}
                                                aria-hidden="true"
                                            >
                                                {isSelected && (
                                                    <svg
                                                        viewBox="0 0 20 20"
                                                        className="h-4 w-4 text-violet-900"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2.5"
                                                    >
                                                        <path d="m4 10 4 4 8-8" />
                                                    </svg>
                                                )}
                                            </span>
                                            <span>{t(option.nameTr, option.nameEn)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <fieldset className="sm:col-span-2">
                            <legend className="mb-2 text-sm text-[var(--theme-text-secondary)]">
                                {t("Kâğıt görünümü", "Paper appearance")}
                            </legend>
                            <div className="grid grid-cols-3 gap-3">
                                {CARD_VIEW_OPTIONS.map((option) => {
                                    const isSelected = cardView === option.value;
                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            aria-pressed={isSelected}
                                            onClick={() => setCardView(option.value)}
                                            className={`rounded-xl border p-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] ${
                                                isSelected
                                                    ? "border-[var(--theme-accent-primary)] bg-[var(--theme-control-hover)] text-[var(--theme-text-primary)]"
                                                    : "border-[var(--theme-border)] text-[var(--theme-text-secondary)] hover:bg-[var(--theme-control-hover)]"
                                            }`}
                                        >
                                            <span
                                                className={`task-form__paper-sample ${option.previewClass}`}
                                                aria-hidden="true"
                                            />
                                            <span className="mt-2 block text-center text-xs">
                                                {t(option.nameTr, option.nameEn)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <label className="flex min-h-10 items-center gap-3 self-end rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-primary)] px-3 py-2 text-sm text-[var(--theme-text-primary)]">
                            <input
                                type="checkbox"
                                checked={isPinned}
                                onChange={(event) =>
                                    setIsPinned(event.target.checked)
                                }
                                className="accent-[var(--theme-accent-primary)]"
                            />
                            {t("Görevi sabitle", "Pin task")}
                        </label>
                    </div>

                    <div className="flex flex-col-reverse gap-2 border-t border-[var(--theme-border)] pt-4 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="min-h-10 rounded-lg border border-[var(--theme-border)] px-4 py-2 text-[var(--theme-text-secondary)] transition hover:bg-[var(--theme-control-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)]"
                        >
                            {t("İptal", "Cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={!title.trim()}
                            className="min-h-10 rounded-lg bg-[var(--theme-button)] px-4 py-2 font-medium text-[var(--theme-text-primary)] transition hover:bg-[var(--theme-accent-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {t("Kaydet", "Save")}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default TaskFormModal;
