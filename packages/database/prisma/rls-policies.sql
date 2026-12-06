-- TAVRYQO-SLD-006 (§6.2 & §6.6): PostgreSQL Row-Level Security Policies
-- Run with a privileged migration role; application queries connect with a non-BYPASSRLS role
-- and set transaction-local context via PrismaService.withTenantContext().

ALTER TABLE projects.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects.projects FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_projects ON projects.projects;
CREATE POLICY workspace_isolation_projects ON projects.projects
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);

ALTER TABLE projects.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects.tasks FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_tasks ON projects.tasks;
CREATE POLICY workspace_isolation_tasks ON projects.tasks
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);

ALTER TABLE collaboration.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaboration.channels FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_channels ON collaboration.channels;
CREATE POLICY workspace_isolation_channels ON collaboration.channels
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);

ALTER TABLE resources.resource_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources.resource_profiles FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_resource_profiles ON resources.resource_profiles;
CREATE POLICY workspace_isolation_resource_profiles ON resources.resource_profiles
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);

ALTER TABLE resources.resource_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources.resource_allocations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_resource_allocations ON resources.resource_allocations;
CREATE POLICY workspace_isolation_resource_allocations ON resources.resource_allocations
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);

ALTER TABLE client.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client.clients FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation_clients ON client.clients;
CREATE POLICY workspace_isolation_clients ON client.clients
  USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
  WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid);
