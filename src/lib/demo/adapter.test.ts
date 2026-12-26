import { beforeEach, describe, expect, it } from "vitest";
import { createDemoAdapter, type DemoActor } from "@/lib/demo/adapter";
import {
  DEMO_MEMBERS,
  createDemoWorkspaceState,
  type DemoWorkspaceState,
} from "@/lib/demo/seed-data";
import {
  DEMO_STORAGE_KEY,
  clearDemoWorkspaceState,
  getCurrentDemoState,
  loadDemoWorkspaceState,
  resetDemoStore,
  resetDemoStoreForTests,
  saveDemoWorkspaceState,
} from "@/lib/demo/store";

function createTestHarness(initialRole: DemoActor["role"] = "owner") {
  let state: DemoWorkspaceState = createDemoWorkspaceState();
  const member = state.members.find((m) => m.role === initialRole) ?? state.members[0];
  let actor: DemoActor = {
    userId: member.userId,
    email: member.email,
    role: initialRole,
  };

  const adapter = createDemoAdapter({
    getActor: () => actor,
    getState: () => state,
    updateState: (updater) => {
      state = updater(state);
      return state;
    },
  });

  return {
    adapter,
    getState: () => state,
    setRole: (role: DemoActor["role"]) => {
      const next = DEMO_MEMBERS.find((m) => m.role === role) ?? DEMO_MEMBERS[0];
      actor = { userId: next.userId, email: next.email, role };
    },
  };
}

describe("demo adapter", () => {
  it("supports full column, task, and comment CRUD for owner", async () => {
    const { adapter, getState } = createTestHarness("owner");
    const board = getState().boards[0];
    const firstCol = board.columns[0];

    const colRes = await adapter.createColumn({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      name: "QA",
    });
    expect(colRes.ok).toBe(true);
    expect(colRes.ok && colRes.data?.name).toBe("QA");
    if (!colRes.ok || !colRes.data) {
      throw new Error("Expected column creation to succeed");
    }

    const renameRes = await adapter.renameColumn({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      columnId: colRes.data.id,
      name: "QA Ready",
    });
    expect(renameRes.ok).toBe(true);

    const taskRes = await adapter.createTask({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      columnId: colRes.data.id,
      title: "Verify demo sandbox",
      priority: "high",
    });
    expect(taskRes.ok).toBe(true);
    if (!taskRes.ok || !taskRes.data) {
      throw new Error("Expected task creation to succeed");
    }

    const moveRes = await adapter.moveTask({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
      targetColumnId: firstCol.id,
      position: "a0",
    });
    expect(moveRes.ok).toBe(true);

    const updateRes = await adapter.updateTask({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
      columnId: firstCol.id,
      title: "Verify demo sandbox updated",
      description: "Detailed notes",
      priority: "urgent",
      assigneeId: DEMO_MEMBERS[1].userId,
      dueDate: "2026-06-01",
    });
    expect(updateRes.ok).toBe(true);
    expect(updateRes.ok && updateRes.data?.priority).toBe("urgent");

    const commentRes = await adapter.createComment({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
      body: "Initial comment",
    });
    expect(commentRes.ok).toBe(true);
    if (!commentRes.ok || !commentRes.data) {
      throw new Error("Expected comment creation to succeed");
    }

    const editCommentRes = await adapter.updateComment({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
      commentId: commentRes.data.id,
      body: "Edited comment",
    });
    expect(editCommentRes.ok).toBe(true);
    expect(editCommentRes.ok && editCommentRes.data?.body).toBe("Edited comment");

    const listRes = await adapter.listComments({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
    });
    expect(listRes.ok).toBe(true);
    expect(listRes.ok && listRes.data?.length).toBe(1);

    const delCommentRes = await adapter.deleteComment({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
      commentId: commentRes.data.id,
    });
    expect(delCommentRes.ok).toBe(true);

    const delTaskRes = await adapter.deleteTask({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      taskId: taskRes.data.id,
    });
    expect(delTaskRes.ok).toBe(true);

    const delColRes = await adapter.deleteColumn({
      workspaceId: getState().workspace.id,
      boardId: board.id,
      columnId: colRes.data.id,
    });
    expect(delColRes.ok).toBe(true);
  });

  it("enforces RBAC permissions for viewer and member roles", async () => {
    const { adapter, getState, setRole } = createTestHarness("viewer");
    const state = getState();
    const board = state.boards[0];
    const col = board.columns[0];
    const task = col.tasks[0];

    const listRes = await adapter.listComments({
      workspaceId: state.workspace.id,
      boardId: board.id,
      taskId: task.id,
    });
    expect(listRes.ok).toBe(true);

    const createTaskDenied = await adapter.createTask({
      workspaceId: state.workspace.id,
      boardId: board.id,
      columnId: col.id,
      title: "Should fail",
    });
    expect(createTaskDenied.ok).toBe(false);

    const createCommentDenied = await adapter.createComment({
      workspaceId: state.workspace.id,
      boardId: board.id,
      taskId: task.id,
      body: "Should fail",
    });
    expect(createCommentDenied.ok).toBe(false);

    setRole("member");
    const createColDenied = await adapter.createColumn({
      workspaceId: state.workspace.id,
      boardId: board.id,
      name: "Blocked",
    });
    expect(createColDenied.ok).toBe(false);

    const ownerComment = (state.commentsByTaskId[task.id] ?? [])[0];
    const deleteOthersCommentDenied = await adapter.deleteComment({
      workspaceId: state.workspace.id,
      boardId: board.id,
      taskId: task.id,
      commentId: ownerComment.id,
    });
    expect(deleteOthersCommentDenied.ok).toBe(false);

    const memberTask = await adapter.createTask({
      workspaceId: state.workspace.id,
      boardId: board.id,
      columnId: col.id,
      title: "Allowed for member",
    });
    expect(memberTask.ok).toBe(true);
  });

  it("rejects cross-workspace IDOR and invalid Zod inputs", async () => {
    const { adapter, getState } = createTestHarness("owner");
    const state = getState();
    const board = state.boards[0];
    const col = board.columns[0];

    const idorRes = await adapter.createTask({
      workspaceId: "99999999-9999-4999-8999-999999999999",
      boardId: board.id,
      columnId: col.id,
      title: "Cross-workspace attempt",
    });
    expect(idorRes.ok).toBe(false);

    const invalidTitleRes = await adapter.createTask({
      workspaceId: state.workspace.id,
      boardId: board.id,
      columnId: col.id,
      title: "   ",
    });
    expect(invalidTitleRes.ok).toBe(false);
  });
});

describe("demo store persistence helpers", () => {
  beforeEach(() => {
    resetDemoStoreForTests();
  });

  it("saves, loads, clears, and ignores corrupt JSON safely", () => {
    const map = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return map.size;
      },
      clear: () => map.clear(),
      getItem: (key) => map.get(key) ?? null,
      key: (index) => Array.from(map.keys())[index] ?? null,
      removeItem: (key) => {
        map.delete(key);
      },
      setItem: (key, value) => {
        map.set(key, value);
      },
    };

    const seed = createDemoWorkspaceState();
    saveDemoWorkspaceState(seed, memoryStorage);
    const loaded = loadDemoWorkspaceState(memoryStorage);
    expect(loaded?.workspace.slug).toBe(seed.workspace.slug);

    memoryStorage.setItem(DEMO_STORAGE_KEY, "{not-valid-json");
    expect(loadDemoWorkspaceState(memoryStorage)).toBeNull();

    clearDemoWorkspaceState(memoryStorage);
    expect(loadDemoWorkspaceState(memoryStorage)).toBeNull();

    expect(getCurrentDemoState().boards.length).toBe(2);
    expect(resetDemoStore().boards.length).toBe(2);
  });
});
