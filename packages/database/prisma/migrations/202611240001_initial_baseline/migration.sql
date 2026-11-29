-- ============================================================================
-- KAVENTRA: CANONICAL DATABASE MIGRATION BASELINE
-- Migration ID: 202611240001_initial_baseline
-- ============================================================================

-- 1. Create Required PostgreSQL Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create the 13 Canonical Module Schemas
CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS organization;
CREATE SCHEMA IF NOT EXISTS "authorization";
CREATE SCHEMA IF NOT EXISTS projects;
CREATE SCHEMA IF NOT EXISTS collaboration;
CREATE SCHEMA IF NOT EXISTS client;
CREATE SCHEMA IF NOT EXISTS resources;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS integrations;
CREATE SCHEMA IF NOT EXISTS automation;
CREATE SCHEMA IF NOT EXISTS billing;
CREATE SCHEMA IF NOT EXISTS platform;
CREATE SCHEMA IF NOT EXISTS audit;

-- 3. Set Search Path to Include Schemas
SET search_path TO public, identity, organization, "authorization", projects, collaboration, client, resources, analytics, integrations, automation, billing, platform, audit;

-- ============================================================================
-- WORKSPACE OWNERSHIP SHAPE CONSTRAINT (Personal vs Organization)
-- ============================================================================

ALTER TABLE organization.workspaces
ADD CONSTRAINT ck_workspace_ownership_shape
CHECK (
    (workspace_type = 'PERSONAL' AND owner_user_id IS NOT NULL AND organization_id IS NULL) OR
    (workspace_type = 'ORGANIZATION' AND organization_id IS NOT NULL AND owner_user_id IS NULL)
);

-- Partial Unique Index: At most 1 active personal workspace per user
CREATE UNIQUE INDEX IF NOT EXISTS uq_user_active_personal_workspace
ON organization.workspaces (owner_user_id)
WHERE workspace_type = 'PERSONAL' AND workspace_status = 'ACTIVE';

-- ============================================================================
-- TASK TO PROJECT-WORKSPACE COMPOSITE INTEGRITY & ORG CONTEXT TRIGGER
-- ============================================================================

ALTER TABLE projects.projects
ADD CONSTRAINT uq_project_id_workspace
UNIQUE (id, workspace_id);

ALTER TABLE projects.tasks
ADD CONSTRAINT fk_task_project_workspace
FOREIGN KEY (project_id, workspace_id)
REFERENCES projects.projects (id, workspace_id)
ON DELETE RESTRICT;

CREATE OR REPLACE FUNCTION projects.fn_enforce_task_org_context()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_project_org_id UUID;
BEGIN
    SELECT organization_id INTO v_project_org_id
    FROM projects.projects WHERE id = NEW.project_id;
    
    IF (NEW.organization_id IS DISTINCT FROM v_project_org_id) THEN
        RAISE EXCEPTION 'Tenant integrity violation: task organization_id does not match project organization_id';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_tasks_enforce_org_context ON projects.tasks;
CREATE TRIGGER trg_tasks_enforce_org_context
BEFORE INSERT OR UPDATE OF project_id, organization_id ON projects.tasks
FOR EACH ROW EXECUTE FUNCTION projects.fn_enforce_task_org_context();

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable and Force RLS on Tenant-Owned Tables
ALTER TABLE projects.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects.projects FORCE ROW LEVEL SECURITY;

ALTER TABLE projects.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects.tasks FORCE ROW LEVEL SECURITY;

-- Project Table RLS Policy
DROP POLICY IF EXISTS p_projects_tenant_isolation ON projects.projects;
CREATE POLICY p_projects_tenant_isolation ON projects.projects
FOR ALL
USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', TRUE), '')::uuid
    AND organization_id IS NOT DISTINCT FROM NULLIF(current_setting('app.organization_id', TRUE), '')::uuid
)
WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', TRUE), '')::uuid
    AND organization_id IS NOT DISTINCT FROM NULLIF(current_setting('app.organization_id', TRUE), '')::uuid
);

-- Task Table RLS Policy
DROP POLICY IF EXISTS p_tasks_tenant_isolation ON projects.tasks;
CREATE POLICY p_tasks_tenant_isolation ON projects.tasks
FOR ALL
USING (
    workspace_id = NULLIF(current_setting('app.workspace_id', TRUE), '')::uuid
    AND organization_id IS NOT DISTINCT FROM NULLIF(current_setting('app.organization_id', TRUE), '')::uuid
)
WITH CHECK (
    workspace_id = NULLIF(current_setting('app.workspace_id', TRUE), '')::uuid
    AND organization_id IS NOT DISTINCT FROM NULLIF(current_setting('app.organization_id', TRUE), '')::uuid
);
