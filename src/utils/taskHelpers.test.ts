import { describe, expect, it } from "vitest";
import type { Task } from "../data/types";
import { updateTaskSubtasks } from "./taskHelpers";

const task: Task = {
  id: 1, title: "Parent", description: "", status: "In Progress", deadline: null,
};

describe("updateTaskSubtasks", () => {
  it("completes the parent once every subtask is complete", () => {
    expect(updateTaskSubtasks(task, [
      { id: 1, title: "A", completed: true },
      { id: 2, title: "B", completed: true },
    ], 123)).toMatchObject({ status: "Completed", completedAt: 123 });
  });

  it("keeps incomplete parents open and reopens completed parents", () => {
    const subtasks = [{ id: 1, title: "A", completed: false }];
    expect(updateTaskSubtasks(task, subtasks).status).toBe("In Progress");
    expect(updateTaskSubtasks({ ...task, status: "Completed", completedAt: 123 }, subtasks))
      .toMatchObject({ status: "In Progress", completedAt: undefined });
  });

  it("does not change normal tasks without subtasks", () => {
    expect(updateTaskSubtasks(task, []).status).toBe("In Progress");
  });

  it("does not reset completion time for an already completed parent", () => {
    expect(updateTaskSubtasks({ ...task, status: "Completed", completedAt: 123 }, [
      { id: 1, title: "A", completed: true },
    ], 456).completedAt).toBe(123);
  });
});
