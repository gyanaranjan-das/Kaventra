import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class IntegrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async listDefinitions() {
    const definitions = await this.prisma.integrationDefinition.findMany({
      where: { isEnabled: true },
      orderBy: { name: 'asc' },
    });

    if (definitions.length === 0) {
      // Return canonical catalog if database not pre-seeded
      return [
        { providerKey: 'slack', name: 'Slack', category: 'COMMUNICATION', authType: 'OAUTH2' },
        { providerKey: 'github', name: 'GitHub', category: 'DEVELOPER', authType: 'GITHUB_APP' },
        { providerKey: 'hubspot', name: 'HubSpot', category: 'CRM', authType: 'OAUTH2' },
        { providerKey: 'google_workspace', name: 'Google Workspace', category: 'PRODUCTIVITY', authType: 'OAUTH2' },
      ];
    }
    return definitions;
  }

  async listConnections(organizationId: string) {
    return this.prisma.integrationConnection.findMany({
      where: { organizationId },
      include: {
        definition: true,
        syncStates: true,
      },
      orderBy: { connectedAt: 'desc' },
    });
  }

  async connectProvider(data: {
    organizationId: string;
    workspaceId?: string;
    providerKey: string;
    accountIdentifier?: string;
    connectedBy: string;
  }) {
    // Upsert integration definition if missing
    await this.prisma.integrationDefinition.upsert({
      where: { providerKey: data.providerKey },
      update: {},
      create: {
        providerKey: data.providerKey,
        name: data.providerKey.toUpperCase(),
        category: 'CUSTOM',
        authType: 'OAUTH2',
      },
    });

    return this.prisma.integrationConnection.create({
      data: {
        organizationId: data.organizationId,
        workspaceId: data.workspaceId,
        providerKey: data.providerKey,
        accountIdentifier: data.accountIdentifier || 'connected-account',
        connectedBy: data.connectedBy,
        status: 'CONNECTED',
      },
      include: { definition: true },
    });
  }
}
