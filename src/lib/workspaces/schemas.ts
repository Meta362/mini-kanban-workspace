import { z } from "zod";

/**
 * Normalizes a workspace name or input into a URL-safe lowercase slug.
 */
export function slugifyWorkspaceName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}

export const workspaceSlugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(48, "Slug must be at most 48 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and hyphens."
  );

export const assignableRoleSchema = z.enum(["admin", "member", "viewer"]);

export const createWorkspaceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Workspace name must be at least 2 characters.")
      .max(60, "Workspace name must be at most 60 characters."),
    slug: z.string().trim().optional(),
  })
  .transform((raw) => ({
    name: raw.name,
    slug:
      raw.slug && raw.slug.length > 0
        ? slugifyWorkspaceName(raw.slug)
        : slugifyWorkspaceName(raw.name),
  }))
  .superRefine((data, ctx) => {
    const slugCheck = workspaceSlugSchema.safeParse(data.slug);
    if (!slugCheck.success) {
      ctx.addIssue({
        code: "custom",
        path: ["slug"],
        message: slugCheck.error.issues[0]?.message ?? "Invalid workspace slug.",
      });
    }
  });

export const updateWorkspaceSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  name: z
    .string()
    .trim()
    .min(2, "Workspace name must be at least 2 characters.")
    .max(60, "Workspace name must be at most 60 characters."),
  slug: workspaceSlugSchema,
});

export const deleteWorkspaceSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  confirmName: z.string().trim().min(1, "Enter the workspace name to confirm deletion."),
});

export const createBoardSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  title: z
    .string()
    .trim()
    .min(1, "Board title is required.")
    .max(80, "Board title must be at most 80 characters."),
});

export const renameBoardSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
  title: z
    .string()
    .trim()
    .min(1, "Board title is required.")
    .max(80, "Board title must be at most 80 characters."),
});

export const deleteBoardSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  boardId: z.uuid("Invalid board ID."),
});

export const inviteMemberSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  role: assignableRoleSchema,
});

export const updateMemberRoleSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  targetUserId: z.uuid("Invalid user ID."),
  role: assignableRoleSchema,
});

export const removeMemberSchema = z.object({
  workspaceId: z.uuid("Invalid workspace ID."),
  targetUserId: z.uuid("Invalid user ID."),
});
