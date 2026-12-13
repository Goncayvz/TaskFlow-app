import { describe, expect, it, vi } from "vitest";
import { normalizeTasks, parseTasks } from "./taskStorage";

describe("taskStorage", () => {
    it("adds defaults to legacy tasks while preserving their existing data", () => {
        const [task] = normalizeTasks([
            {
                id: 12,
                title: "Plan sprint",
                description: "Prepare the next sprint",
                status: "In Progress",
                deadline: "Friday",
                deadlineDate: "2026-12-18",
                subtasks: [{ id: 3, title: "Review backlog", completed: true }],
                createdAt: 100,
                completedAt: 200,
            },
        ]);

        expect(task).toEqual({
            id: 12,
            title: "Plan sprint",
            description: "Prepare the next sprint",
            status: "In Progress",
            deadline: "Friday",
            deadlineDate: "2026-12-18",
            subtasks: [{ id: 3, title: "Review backlog", completed: true }],
            createdAt: 100,
            completedAt: 200,
            priority: "medium",
            cardColor: "default",
            cardView: "plain",
            isPinned: false,
        });
    });

    it("replaces invalid new fields with safe defaults", () => {
        const [task] = normalizeTasks([
            {
                id: 1,
                title: "Task",
                description: "",
                status: "Pending",
                deadline: null,
                priority: "urgent",
                cardColor: "purple",
                cardView: "lined-paper",
                isPinned: "yes",
            },
        ]);

        expect(task).toMatchObject({
            priority: "medium",
            cardColor: "default",
            cardView: "plain",
            isPinned: false,
        });
    });

    it("ignores malformed task entries and safely handles invalid JSON", () => {
        expect(
            normalizeTasks([{ id: "invalid" }, null, { id: 2, title: "Missing description" }])
        ).toEqual([]);

        const consoleError = vi
            .spyOn(console, "error")
            .mockImplementation(() => undefined);
        expect(parseTasks("{")).toEqual([]);
        expect(consoleError).toHaveBeenCalledOnce();
        consoleError.mockRestore();
    });
});
