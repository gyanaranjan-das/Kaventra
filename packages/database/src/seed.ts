import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding KAVENTRA canonical development environment...');

  // 1. Seed or resolve primary user
  const passwordHash = await argon2.hash('SuperSecretPassword123!');
  
  let user = await prisma.user.findFirst({
    where: { emails: { some: { email: 'gyanaranjan@ediyrex.com' } } },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        displayName: 'Gyanaranjan Das',
        firstName: 'Gyanaranjan',
        lastName: 'Das',
        isPlatformAdmin: true,
        emails: {
          create: {
            email: 'gyanaranjan@ediyrex.com',
            normalizedEmail: 'gyanaranjan@ediyrex.com',
            verificationStatus: 'VERIFIED',
            isPrimary: true,
            verifiedAt: new Date(),
          },
        },
        credentials: {
          create: {
            credentialType: 'PASSWORD',
            passwordHash,
          },
        },
      },
    });
    console.log(`Created primary user: ${user.displayName} (${user.id})`);
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { isPlatformAdmin: true },
    });
    console.log(`Found existing user (ensured platform admin): ${user.displayName} (${user.id})`);
  }

  // 2. Seed Organization
  let org = await prisma.organization.findFirst({
    where: { slug: 'acme-delivery-operations' },
  });

  if (!org) {
    org = await prisma.organization.create({
      data: {
        name: 'Acme Delivery Operations',
        slug: 'acme-delivery-operations',
        organizationStatus: 'ACTIVE',
        createdByUserId: user.id,
        memberships: {
          create: {
            userId: user.id,
            membershipStatus: 'ACTIVE',
          },
        },
      },
    });
    console.log(`Created organization: ${org.name} (${org.id})`);
  }

  // 3. Seed Workspace
  let workspace = await prisma.workspace.findFirst({
    where: { organizationId: org.id, slug: 'core-workspace' },
  });

  if (!workspace) {
    workspace = await prisma.workspace.create({
      data: {
        organizationId: org.id,
        name: 'Acme Core Workspace',
        slug: 'core-workspace',
        workspaceType: 'ORGANIZATION',
        workspaceStatus: 'ACTIVE',
        createdByUserId: user.id,
        memberships: {
          create: {
            userId: user.id,
            membershipStatus: 'ACTIVE',
          },
        },
      },
    });
    console.log(`Created workspace: ${workspace.name} (${workspace.id})`);
  }

  // 4. Seed Project: Project Apollo
  let project = await prisma.project.findFirst({
    where: { workspaceId: workspace.id, name: 'Project Apollo: Q4 Deliverables' },
  });

  if (!project) {
    project = await prisma.project.create({
      data: {
        workspaceId: workspace.id,
        organizationId: org.id,
        name: 'Project Apollo: Q4 Deliverables',
        projectKey: 'APOLLO',
        status: 'ACTIVE',
        priority: 'HIGH',
        createdByUserId: user.id,
      },
    });

    const todoSection = await prisma.projectSection.create({
      data: { projectId: project.id, name: 'To Do', position: 1000, isDefault: true },
    });
    const inProgressSection = await prisma.projectSection.create({
      data: { projectId: project.id, name: 'In Progress', position: 2000, isDefault: false },
    });
    const doneSection = await prisma.projectSection.create({
      data: { projectId: project.id, name: 'Completed', position: 3000, isDefault: false },
    });

    // Seed tasks
    await prisma.task.createMany({
      data: [
        {
          workspaceId: workspace.id,
          organizationId: org.id,
          projectId: project.id,
          sectionId: todoSection.id,
          title: 'Setup S3 Multipart Vault',
          description: 'Configure KMS envelope encryption and private presigned URLs for deliverable uploads.',
          priority: 'HIGH',
          position: 1000,
          createdByUserId: user.id,
        },
        {
          workspaceId: workspace.id,
          organizationId: org.id,
          projectId: project.id,
          sectionId: todoSection.id,
          title: 'Audit Trail Retention Job',
          description: 'Implement pg_cron trigger for 365-day cold archive table partitioning.',
          priority: 'MED',
          position: 2000,
          createdByUserId: user.id,
        },
        {
          workspaceId: workspace.id,
          organizationId: org.id,
          projectId: project.id,
          sectionId: inProgressSection.id,
          title: 'Client Portal Grant Flow',
          description: 'Wire TVQ-FE-004 approval chain with single-decision resolution and client review tokens.',
          priority: 'HIGH',
          position: 1000,
          createdByUserId: user.id,
        },
        {
          workspaceId: workspace.id,
          organizationId: org.id,
          projectId: project.id,
          sectionId: doneSection.id,
          title: '187-Table Schema Baseline',
          description: '13 PostgreSQL domain schemas with UUIDv7 and transaction-local RLS applied.',
          priority: 'HIGH',
          position: 1000,
          completedAt: new Date(),
          createdByUserId: user.id,
        },
        {
          workspaceId: workspace.id,
          organizationId: org.id,
          projectId: project.id,
          sectionId: doneSection.id,
          title: 'Argon2id Session Token Auth',
          description: 'Cryptographically secure token split with SHA-256 verifier persisted.',
          priority: 'HIGH',
          position: 2000,
          completedAt: new Date(),
          createdByUserId: user.id,
        },
      ],
    });
    console.log(`Created Project Apollo with sections and 5 tasks.`);
  }

  // 5. Seed Client & Deliverable
  let client = await prisma.client.findFirst({
    where: { workspaceId: workspace.id, name: 'Acme Global Client' },
  });

  if (!client) {
    client = await prisma.client.create({
      data: {
        workspaceId: workspace.id,
        name: 'Acme Global Client',
        status: 'ACTIVE',
      },
    });

    const contact = await prisma.clientContact.create({
      data: {
        clientId: client.id,
        email: 'sarah.jenkins@acmeclient.com',
        fullName: 'Sarah Jenkins',
        portalRole: 'REVIEWER',
        invitationStatus: 'ACCEPTED',
      },
    });

    await prisma.clientProject.create({
      data: {
        clientId: client.id,
        projectId: project.id,
        accessStatus: 'ACTIVE',
      },
    });

    const deliverable = await prisma.deliverable.create({
      data: {
        workspaceId: workspace.id,
        projectId: project.id,
        title: 'Brand Architecture & UI Design Kit',
        description: 'Primary deliverables package including Figma design systems and production component guidelines.',
      },
    });

    const version = await prisma.deliverableVersion.create({
      data: {
        deliverableId: deliverable.id,
        versionNumber: 2,
        fileKey: 'deliverables/apollo/brand-architecture-v2.1.pdf',
        checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        title: 'Brand Architecture v2.1 (Production Revision)',
        notes: 'Updated typography scales, dark-mode tokens, and accessibility contrast compliant badge states.',
        status: 'PENDING_REVIEW',
        submittedByUserId: user.id,
      },
    });

    await prisma.reviewCycle.create({
      data: {
        deliverableVersionId: version.id,
        cycleNumber: 1,
        status: 'IN_REVIEW',
      },
    });

    console.log(`Created Client Portal demo state for contact ${contact.email}`);
  }

  // 6. Seed Billing Subscription
  let sub = await prisma.subscription.findFirst({
    where: { organizationId: org.id },
  });

  if (!sub) {
    sub = await prisma.subscription.create({
      data: {
        organizationId: org.id,
        stripeSubscriptionId: 'sub_demo_' + Math.random().toString(36).substring(2, 9),
        stripeCustomerId: 'cus_demo_acme_org',
        planTier: 'PRO',
        status: 'ACTIVE',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`Created PRO subscription for ${org.name}`);
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
