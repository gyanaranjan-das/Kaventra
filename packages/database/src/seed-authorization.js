const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- SEEDING CANONICAL ROLES AND PERMISSIONS (TVQ-FE-007) ---');

  const permissionsData = [
    // projects
    { action: 'read', resource: 'projects', description: 'Read projects' },
    { action: 'create', resource: 'projects', description: 'Create projects' },
    { action: 'update', resource: 'projects', description: 'Update projects' },
    { action: 'archive', resource: 'projects', description: 'Archive projects' },
    // tasks
    { action: 'read', resource: 'tasks', description: 'Read tasks' },
    { action: 'create', resource: 'tasks', description: 'Create tasks' },
    { action: 'update', resource: 'tasks', description: 'Update tasks' },
    { action: 'assign', resource: 'tasks', description: 'Assign tasks' },
    { action: 'transition', resource: 'tasks', description: 'Transition task states' },
    // files
    { action: 'read', resource: 'files', description: 'Read files' },
    { action: 'upload', resource: 'files', description: 'Upload files' },
    { action: 'share', resource: 'files', description: 'Share files externally' },
    { action: 'delete', resource: 'files', description: 'Delete files' },
    // automations
    { action: 'read', resource: 'automations', description: 'Read automations' },
    { action: 'create', resource: 'automations', description: 'Create automations' },
    { action: 'publish', resource: 'automations', description: 'Publish automations' },
    // billing
    { action: 'read', resource: 'billing', description: 'Read billing details' },
    { action: 'manage', resource: 'billing', description: 'Manage commercial subscriptions' },
    // members
    { action: 'read', resource: 'members', description: 'Read members' },
    { action: 'invite', resource: 'members', description: 'Invite members' },
    { action: 'remove', resource: 'members', description: 'Remove members' },
    // client
    { action: 'review', resource: 'client', description: 'Review deliverables' },
    { action: 'approve', resource: 'client', description: 'Approve deliverables' },
    { action: 'visibility.manage', resource: 'client', description: 'Manage client project visibility' },
    // support
    { action: 'grant.create', resource: 'support', description: 'Create support grant' },
    { action: 'grant.revoke', resource: 'support', description: 'Revoke support grant' },
    // audit
    { action: 'read', resource: 'audit', description: 'Read audit logs' },
    // wildcard
    { action: '*', resource: '*', description: 'Super Administrator wildcard authority' },
  ];

  for (const perm of permissionsData) {
    await prisma.permission.upsert({
      where: { action_resource: { action: perm.action, resource: perm.resource } },
      update: { description: perm.description },
      create: perm,
    });
  }
  console.log(`Upserted ${permissionsData.length} canonical permissions.`);

  // 2. Canonical Roles
  const rolesData = [
    {
      code: 'PLATFORM_ADMIN',
      name: 'Platform Super Administrator',
      scopeType: 'PLATFORM',
      isSystem: true,
      permissions: ['*:*'],
    },
    {
      code: 'SUPPORT_OPERATOR',
      name: 'Support Operations Engineer',
      scopeType: 'PLATFORM',
      isSystem: true,
      permissions: ['support:grant.create', 'support:grant.revoke', 'audit:read'],
    },
    {
      code: 'ORGANIZATION_OWNER',
      name: 'Organization Owner',
      scopeType: 'ORGANIZATION',
      isSystem: true,
      permissions: ['*:*'],
    },
    {
      code: 'ORGANIZATION_ADMIN',
      name: 'Organization Administrator',
      scopeType: 'ORGANIZATION',
      isSystem: true,
      permissions: [
        'projects:read', 'projects:create', 'projects:update', 'projects:archive',
        'tasks:read', 'tasks:create', 'tasks:update', 'tasks:assign', 'tasks:transition',
        'files:read', 'files:upload', 'files:share', 'files:delete',
        'automations:read', 'automations:create', 'automations:publish',
        'billing:read', 'billing:manage', 'members:read', 'members:invite', 'members:remove',
        'client:visibility.manage',
      ],
    },
    {
      code: 'WORKSPACE_ADMIN',
      name: 'Workspace Administrator',
      scopeType: 'WORKSPACE',
      isSystem: true,
      permissions: [
        'projects:read', 'projects:create', 'projects:update',
        'tasks:read', 'tasks:create', 'tasks:update', 'tasks:assign', 'tasks:transition',
        'files:read', 'files:upload', 'files:share',
        'automations:read', 'automations:create', 'automations:publish',
        'members:read', 'members:invite',
      ],
    },
    {
      code: 'WORKSPACE_MEMBER',
      name: 'Workspace Member',
      scopeType: 'WORKSPACE',
      isSystem: true,
      permissions: [
        'projects:read',
        'tasks:read', 'tasks:create', 'tasks:update', 'tasks:transition',
        'files:read', 'files:upload',
        'automations:read',
      ],
    },
    {
      code: 'CLIENT_REVIEWER',
      name: 'Client Portal Reviewer',
      scopeType: 'CLIENT',
      isSystem: true,
      permissions: ['client:review', 'client:approve', 'files:read', 'projects:read'],
    },
  ];

  for (const roleDef of rolesData) {
    let role = await prisma.role.findUnique({ where: { code: roleDef.code } });
    if (!role) {
      role = await prisma.role.create({
        data: {
          code: roleDef.code,
          name: roleDef.name,
          scopeType: roleDef.scopeType,
          isSystem: roleDef.isSystem,
        },
      });
    }

    // Attach permissions
    for (const pStr of roleDef.permissions) {
      const [res, act] = pStr.split(':');
      const permRecord = await prisma.permission.findFirst({
        where: { resource: res, action: act },
      });
      if (permRecord) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permRecord.id } },
          update: {},
          create: { roleId: role.id, permissionId: permRecord.id },
        });
      }
    }
  }
  console.log(`Upserted ${rolesData.length} canonical roles.`);

  // 3. Assign Primary User (Gyanaranjan Das) as ORGANIZATION_OWNER and WORKSPACE_ADMIN
  const user = await prisma.user.findFirst({
    where: { emails: { some: { email: 'gyanaranjan@ediyrex.com' } } },
  });

  if (user) {
    const org = await prisma.organization.findFirst();
    const workspace = await prisma.workspace.findFirst();
    const ownerRole = await prisma.role.findUnique({ where: { code: 'ORGANIZATION_OWNER' } });
    const wsAdminRole = await prisma.role.findUnique({ where: { code: 'WORKSPACE_ADMIN' } });

    if (org && ownerRole) {
      const existing = await prisma.roleAssignment.findFirst({
        where: { actorId: user.id, roleId: ownerRole.id, scopeId: org.id },
      });
      if (!existing) {
        await prisma.roleAssignment.create({
          data: {
            actorId: user.id,
            roleId: ownerRole.id,
            scopeType: 'ORGANIZATION',
            scopeId: org.id,
            grantedBy: user.id,
          },
        });
        console.log(`Assigned ORGANIZATION_OWNER to user ${user.id} on org ${org.id}`);
      }
    }

    if (workspace && wsAdminRole) {
      const existingWs = await prisma.roleAssignment.findFirst({
        where: { actorId: user.id, roleId: wsAdminRole.id, scopeId: workspace.id },
      });
      if (!existingWs) {
        await prisma.roleAssignment.create({
          data: {
            actorId: user.id,
            roleId: wsAdminRole.id,
            scopeType: 'WORKSPACE',
            scopeId: workspace.id,
            grantedBy: user.id,
          },
        });
        console.log(`Assigned WORKSPACE_ADMIN to user ${user.id} on workspace ${workspace.id}`);
      }
    }
  }

  console.log('Canonical authorization seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed authz error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
