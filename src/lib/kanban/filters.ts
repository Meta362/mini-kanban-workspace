import type { BoardColumnData, BoardFilterState, TaskPriority } from "@/lib/kanban/types";

const VALID_PRIORITIES: readonly TaskPriority[] = ["low", "medium", "high", "urgent"];

export const EMPTY_BOARD_FILTERS: BoardFilterState = {
  q: "",
  status: "",
  priority: "",
  assignee: "",
};

function isTaskPriority(value: string | null): value is TaskPriority {
  return value !== null && (VALID_PRIORITIES as readonly string[]).includes(value);
}

/**
 * Parses board filter state from URLSearchParams or a compatible `.get()` reader.
 */
export function parseBoardFilters(
  params: URLSearchParams | { get(name: string): string | null }
): BoardFilterState {
  const q = params.get("q") ?? "";
  const status = (params.get("status") ?? "").trim();
  const rawPriority = (params.get("priority") ?? "").trim().toLowerCase();
  const priority: TaskPriority | "" = isTaskPriority(rawPriority) ? rawPriority : "";
  const assignee = (params.get("assignee") ?? "").trim();

  return {
    q,
    status,
    priority,
    assignee,
  };
}

/**
 * Serializes non-empty board filters into URLSearchParams.
 */
export function serializeBoardFilters(filters: BoardFilterState): URLSearchParams {
  const params = new URLSearchParams();
  const trimmedQ = filters.q.trim();
  if (trimmedQ) {
    params.set("q", trimmedQ);
  }
  if (filters.status.trim()) {
    params.set("status", filters.status.trim());
  }
  if (filters.priority) {
    params.set("priority", filters.priority);
  }
  if (filters.assignee.trim()) {
    params.set("assignee", filters.assignee.trim());
  }
  return params;
}

/**
 * Returns true if any board filter is currently active.
 */
export function hasActiveBoardFilters(filters: BoardFilterState): boolean {
  return Boolean(
    filters.q.trim() || filters.status.trim() || filters.priority || filters.assignee.trim()
  );
}

/**
 * Filters board columns and tasks according to status, priority, assignee, and search query.
 */
export function filterBoardColumns(
  columns: readonly BoardColumnData[],
  filters: BoardFilterState
): BoardColumnData[] {
  const statusFilter = filters.status.trim();
  const priorityFilter = filters.priority;
  const assigneeFilter = filters.assignee.trim();
  const query = filters.q.trim().toLowerCase();

  const matchingColumns = statusFilter ? columns.filter((col) => col.id === statusFilter) : columns;

  return matchingColumns.map((col) => ({
    ...col,
    tasks: col.tasks.filter((task) => {
      if (priorityFilter && task.priority !== priorityFilter) {
        return false;
      }
      if (assigneeFilter === "unassigned") {
        if (task.assigneeId !== null) {
          return false;
        }
      } else if (assigneeFilter && task.assigneeId !== assigneeFilter) {
        return false;
      }
      if (query) {
        const titleMatch = task.title.toLowerCase().includes(query);
        const descMatch = (task.description ?? "").toLowerCase().includes(query);
        if (!titleMatch && !descMatch) {
          return false;
        }
      }
      return true;
    }),
  }));
}
