import { z } from "zod";

export const taskPrioritySchema = z.enum(["low", "medium", "high", "urgent"]);

export const positionSchema = z
  .string()
  .trim()
  .min(1, "Position is required.")
  .max(128, "Position is too long.");

export const createColumnSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  name: z
    .string()
    .trim()
    .min(1, "Column name is required.")
    .max(60, "Column name must be at most 60 characters."),
});

export const renameColumnSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  columnId: z.uuid("Invalid column ID."),
  name: z
    .string()
    .trim()
    .min(1, "Column name is required.")
    .max(60, "Column name must be at most 60 characters."),
});

export const deleteColumnSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  columnId: z.uuid("Invalid column ID."),
});

export const reorderColumnSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  columnId: z.uuid("Invalid column ID."),
  position: positionSchema,
});

export const createTaskSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  columnId: z.uuid("Invalid column ID."),
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(160, "Task title must be at most 160 characters."),
  priority: taskPrioritySchema.default("medium"),
});

export const moveTaskSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
  targetColumnId: z.uuid("Invalid target column ID."),
  position: positionSchema,
});

export const deleteTaskSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
});

export const updateTaskSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
  columnId: z.uuid("Invalid column ID."),
  title: z
    .string()
    .trim()
    .min(1, "Task title is required.")
    .max(160, "Task title must be at most 160 characters."),
  description: z
    .string()
    .trim()
    .max(4000, "Description must be at most 4000 characters.")
    .nullable()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  priority: taskPrioritySchema,
  assigneeId: z
    .uuid("Invalid assignee ID.")
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  dueDate: z
    .string()
    .trim()
    .nullable()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), "Invalid due date.")
    .transform((value) => (value && value.length > 0 ? value : null)),
});

export const listCommentsSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
});

export const createCommentSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
  body: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(2000, "Comment must be at most 2000 characters."),
});

export const updateCommentSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
  commentId: z.uuid("Invalid comment ID."),
  body: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(2000, "Comment must be at most 2000 characters."),
});

export const deleteCommentSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  taskId: z.uuid("Invalid task ID."),
  commentId: z.uuid("Invalid comment ID."),
});
