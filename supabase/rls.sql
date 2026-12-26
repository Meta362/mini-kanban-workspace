-- Idempotent Supabase RLS policies for Mini Kanban Workspace.
-- Run this in Supabase SQL Editor after pushing the Drizzle schema.

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Helper functions (SECURITY DEFINER to avoid recursive RLS evaluation)
CREATE OR REPLACE FUNCTION public.get_workspace_role(p_workspace_id uuid)
RETURNS public.workspace_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT wm.role
  FROM public.workspace_members wm
  WHERE wm.workspace_id = p_workspace_id
    AND wm.user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_workspace_role(
  p_workspace_id uuid,
  p_roles public.workspace_role[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members wm
    WHERE wm.workspace_id = p_workspace_id
      AND wm.user_id = auth.uid()
      AND wm.role = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.board_workspace_id(p_board_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.workspace_id
  FROM public.boards b
  WHERE b.id = p_board_id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.task_workspace_id(p_task_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.workspace_id
  FROM public.tasks t
  JOIN public.boards b ON b.id = t.board_id
  WHERE t.id = p_task_id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.workspace_has_owner(p_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members wm
    WHERE wm.workspace_id = p_workspace_id
      AND wm.role = 'owner'::public.workspace_role
  );
$$;

CREATE OR REPLACE FUNCTION public.column_in_board(p_column_id uuid, p_board_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.columns c
    WHERE c.id = p_column_id
      AND c.board_id = p_board_id
  );
$$;

REVOKE ALL ON FUNCTION public.get_workspace_role(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_workspace_role(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.has_workspace_role(uuid, public.workspace_role[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(uuid, public.workspace_role[]) TO authenticated;

REVOKE ALL ON FUNCTION public.board_workspace_id(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.board_workspace_id(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.task_workspace_id(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.task_workspace_id(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.workspace_has_owner(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.workspace_has_owner(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.column_in_board(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.column_in_board(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.prevent_workspace_creator_change()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION 'workspaces.created_by cannot be modified';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS workspaces_prevent_creator_change ON public.workspaces;
CREATE TRIGGER workspaces_prevent_creator_change
BEFORE UPDATE ON public.workspaces
FOR EACH ROW
EXECUTE FUNCTION public.prevent_workspace_creator_change();

-- workspaces
DROP POLICY IF EXISTS workspaces_select ON public.workspaces;
CREATE POLICY workspaces_select ON public.workspaces
FOR SELECT
USING (
  created_by = auth.uid()
  OR public.get_workspace_role(id) IS NOT NULL
);

DROP POLICY IF EXISTS workspaces_insert ON public.workspaces;
CREATE POLICY workspaces_insert ON public.workspaces
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

DROP POLICY IF EXISTS workspaces_update ON public.workspaces;
CREATE POLICY workspaces_update ON public.workspaces
FOR UPDATE
USING (public.has_workspace_role(id, ARRAY['owner', 'admin']::public.workspace_role[]))
WITH CHECK (public.has_workspace_role(id, ARRAY['owner', 'admin']::public.workspace_role[]));

DROP POLICY IF EXISTS workspaces_delete ON public.workspaces;
CREATE POLICY workspaces_delete ON public.workspaces
FOR DELETE
USING (public.has_workspace_role(id, ARRAY['owner']::public.workspace_role[]));

-- workspace_members
DROP POLICY IF EXISTS workspace_members_select ON public.workspace_members;
CREATE POLICY workspace_members_select ON public.workspace_members
FOR SELECT
USING (public.get_workspace_role(workspace_id) IS NOT NULL);

DROP POLICY IF EXISTS workspace_members_insert ON public.workspace_members;
CREATE POLICY workspace_members_insert ON public.workspace_members
FOR INSERT
WITH CHECK (
  (
    role = 'owner'::public.workspace_role
    AND user_id = auth.uid()
    AND NOT public.workspace_has_owner(workspace_id)
    AND EXISTS (
      SELECT 1
      FROM public.workspaces w
      WHERE w.id = workspace_id AND w.created_by = auth.uid()
    )
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['owner']::public.workspace_role[])
    AND role <> 'owner'::public.workspace_role
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['admin']::public.workspace_role[])
    AND role = ANY(ARRAY['member', 'viewer']::public.workspace_role[])
  )
);

DROP POLICY IF EXISTS workspace_members_update ON public.workspace_members;
CREATE POLICY workspace_members_update ON public.workspace_members
FOR UPDATE
USING (
  (
    public.has_workspace_role(workspace_id, ARRAY['owner']::public.workspace_role[])
    AND role <> 'owner'::public.workspace_role
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['admin']::public.workspace_role[])
    AND role = ANY(ARRAY['member', 'viewer']::public.workspace_role[])
  )
)
WITH CHECK (
  (
    public.has_workspace_role(workspace_id, ARRAY['owner']::public.workspace_role[])
    AND role <> 'owner'::public.workspace_role
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['admin']::public.workspace_role[])
    AND role = ANY(ARRAY['member', 'viewer']::public.workspace_role[])
  )
);

DROP POLICY IF EXISTS workspace_members_delete ON public.workspace_members;
CREATE POLICY workspace_members_delete ON public.workspace_members
FOR DELETE
USING (
  (
    user_id = auth.uid()
    AND role <> 'owner'::public.workspace_role
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['owner']::public.workspace_role[])
    AND role <> 'owner'::public.workspace_role
  )
  OR (
    public.has_workspace_role(workspace_id, ARRAY['admin']::public.workspace_role[])
    AND role = ANY(ARRAY['member', 'viewer']::public.workspace_role[])
  )
);

-- boards
DROP POLICY IF EXISTS boards_select ON public.boards;
CREATE POLICY boards_select ON public.boards
FOR SELECT
USING (public.get_workspace_role(workspace_id) IS NOT NULL);

DROP POLICY IF EXISTS boards_insert ON public.boards;
CREATE POLICY boards_insert ON public.boards
FOR INSERT
WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
);

DROP POLICY IF EXISTS boards_update ON public.boards;
CREATE POLICY boards_update ON public.boards
FOR UPDATE
USING (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
)
WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
);

DROP POLICY IF EXISTS boards_delete ON public.boards;
CREATE POLICY boards_delete ON public.boards
FOR DELETE
USING (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']::public.workspace_role[])
);

-- columns
DROP POLICY IF EXISTS columns_select ON public.columns;
CREATE POLICY columns_select ON public.columns
FOR SELECT
USING (public.get_workspace_role(public.board_workspace_id(board_id)) IS NOT NULL);

DROP POLICY IF EXISTS columns_insert ON public.columns;
CREATE POLICY columns_insert ON public.columns
FOR INSERT
WITH CHECK (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS columns_update ON public.columns;
CREATE POLICY columns_update ON public.columns
FOR UPDATE
USING (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin']::public.workspace_role[]
  )
)
WITH CHECK (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS columns_delete ON public.columns;
CREATE POLICY columns_delete ON public.columns
FOR DELETE
USING (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin']::public.workspace_role[]
  )
);

-- tasks
DROP POLICY IF EXISTS tasks_select ON public.tasks;
CREATE POLICY tasks_select ON public.tasks
FOR SELECT
USING (public.get_workspace_role(public.board_workspace_id(board_id)) IS NOT NULL);

DROP POLICY IF EXISTS tasks_insert ON public.tasks;
CREATE POLICY tasks_insert ON public.tasks
FOR INSERT
WITH CHECK (
  created_by = auth.uid()
  AND public.column_in_board(column_id, board_id)
  AND public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS tasks_update ON public.tasks;
CREATE POLICY tasks_update ON public.tasks
FOR UPDATE
USING (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
)
WITH CHECK (
  public.column_in_board(column_id, board_id)
  AND public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS tasks_delete ON public.tasks;
CREATE POLICY tasks_delete ON public.tasks
FOR DELETE
USING (
  public.has_workspace_role(
    public.board_workspace_id(board_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
);

-- comments
DROP POLICY IF EXISTS comments_select ON public.comments;
CREATE POLICY comments_select ON public.comments
FOR SELECT
USING (public.get_workspace_role(public.task_workspace_id(task_id)) IS NOT NULL);

DROP POLICY IF EXISTS comments_insert ON public.comments;
CREATE POLICY comments_insert ON public.comments
FOR INSERT
WITH CHECK (
  author_id = auth.uid()
  AND public.has_workspace_role(
    public.task_workspace_id(task_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS comments_update ON public.comments;
CREATE POLICY comments_update ON public.comments
FOR UPDATE
USING (
  author_id = auth.uid()
  AND public.has_workspace_role(
    public.task_workspace_id(task_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
)
WITH CHECK (
  author_id = auth.uid()
  AND public.has_workspace_role(
    public.task_workspace_id(task_id),
    ARRAY['owner', 'admin', 'member']::public.workspace_role[]
  )
);

DROP POLICY IF EXISTS comments_delete ON public.comments;
CREATE POLICY comments_delete ON public.comments
FOR DELETE
USING (
  (
    author_id = auth.uid()
    AND public.has_workspace_role(
      public.task_workspace_id(task_id),
      ARRAY['owner', 'admin', 'member']::public.workspace_role[]
    )
  )
  OR public.has_workspace_role(
    public.task_workspace_id(task_id),
    ARRAY['owner', 'admin']::public.workspace_role[]
  )
);
