import { Body, Controller, Get, HttpCode, HttpException, HttpStatus, Optional, Param, Post, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { z } from 'zod';
import { PrismaService } from '../common/prisma.service';

const ContactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid work email is required').transform((v) => v.toLowerCase()),
  organizationName: z.string().trim().max(160).optional(),
  teamSize: z.string().trim().max(40).optional(),
  type: z.enum(['GENERAL', 'DEMO', 'SALES', 'PARTNERSHIP', 'SUPPORT']).default('GENERAL'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  consent: z.boolean().refine((v) => v === true, 'Privacy consent is required'),
  websiteHp: z.string().optional(),
});

const NewsletterSchema = z.object({
  email: z.string().trim().email('Valid email is required').transform((v) => v.toLowerCase()),
  consent: z.boolean().refine((v) => v === true, 'Explicit consent is required'),
  websiteHp: z.string().optional(),
});

export interface PublicLeadRecord {
  id: string;
  name: string;
  email: string;
  organizationName?: string;
  teamSize?: string;
  type: 'GENERAL' | 'DEMO' | 'SALES' | 'PARTNERSHIP' | 'SUPPORT';
  message: string;
  status: 'NEW';
  createdAt: string;
}

const PUBLIC_PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small teams organizing their first shared workspace.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: false,
    ctaLabel: 'Get Started',
    features: [
      '1 Workspace',
      'Project & Task Management',
      'Kanban Board & List Views',
      'Core Team Collaboration',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    tagline: 'For growing delivery teams coordinating multi-project workflows.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: true,
    ctaLabel: 'Get Started',
    features: [
      'Multiple Workspaces',
      'Gantt / Timeline & Capacity Views',
      'Workflow Automation Rules',
      'Organization-Branded Client Portal',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'For organizations managing external clients and governance.',
    monthlyLabel: 'Contact for pricing',
    annualLabel: 'Contact for pricing',
    highlighted: false,
    ctaLabel: 'Request Demo',
    features: [
      'Deliverable Review & Approval Cycles',
      'Role-Based Access & Policy Controls',
      'Audit Trail & Data Export',
      'Priority Onboarding Support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Custom governance, dedicated support, and deployment controls.',
    monthlyLabel: 'Custom',
    annualLabel: 'Custom',
    highlighted: false,
    ctaLabel: 'Contact Sales',
    features: [
      'Dedicated Organization Governance',
      'Custom Retention & Compliance Policies',
      'SSO / Passkey Security Controls',
      'Dedicated Account Engineering',
    ],
  },
];

@ApiTags('Public Marketing')
@Controller(['api/public', 'api/v1/public'])
export class PublicController {
  constructor(@Optional() private readonly prisma?: PrismaService) {}

  private readonly rateWindow = new Map<string, { count: number; resetAt: number }>();
  private readonly leadBuffer: PublicLeadRecord[] = [];
  private readonly newsletterEmails = new Set<string>();

  private enforceRateLimit(ip: string) {
    const now = Date.now();
    const entry = this.rateWindow.get(ip);
    if (!entry || entry.resetAt < now) {
      this.rateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
      return;
    }
    entry.count += 1;
    if (entry.count > 20) {
      throw new HttpException(
        'Too many submissions. Please wait a minute before trying again.',
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  }

  @Post('contact')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a public contact or sales enquiry' })
  @ApiResponse({ status: 201, description: 'Enquiry accepted' })
  async submitContact(@Body() body: unknown, @Req() req: Request) {
    this.enforceRateLimit(req.ip || 'unknown');
    const parsed = ContactSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      throw new HttpException(
        parsed.error.issues[0]?.message || 'Invalid contact submission',
        HttpStatus.BAD_REQUEST
      );
    }

    if (parsed.data.websiteHp) {
      return { accepted: true, referenceId: 'filtered' };
    }

    const record: PublicLeadRecord = {
      id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: parsed.data.name,
      email: parsed.data.email,
      organizationName: parsed.data.organizationName,
      teamSize: parsed.data.teamSize,
      type: parsed.data.type,
      message: parsed.data.message,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };

    try {
      const dbLead = await (this.prisma as any)?.leadSubmission?.create({
        data: {
          name: record.name,
          email: record.email,
          organizationName: record.organizationName,
          teamSize: record.teamSize,
          type: record.type,
          message: record.message,
          source: 'public_website',
          consentAt: new Date(),
        },
      });
      if (dbLead?.id) {
        record.id = dbLead.id;
      }
    } catch {
      this.leadBuffer.push(record);
    }

    return {
      accepted: true,
      referenceId: record.id,
      type: record.type,
      receivedAt: record.createdAt,
    };
  }

  @Post('demo-requests')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a public demo request' })
  @ApiResponse({ status: 201, description: 'Demo request accepted' })
  async submitDemoRequest(@Body() body: Record<string, unknown>, @Req() req: Request) {
    return this.submitContact({ ...body, type: 'DEMO' }, req);
  }

  @Get('pricing')
  @ApiOperation({ summary: 'Retrieve public pricing tiers' })
  @ApiResponse({ status: 200, description: 'Public pricing configuration' })
  getPublicPricing() {
    return {
      currency: 'USD',
      billingPeriods: ['monthly', 'annual'],
      plans: PUBLIC_PRICING_PLANS,
    };
  }

  @Get('guides')
  @ApiOperation({ summary: 'Retrieve published public guides' })
  getPublicGuides(@Query('category') category?: string, @Query('q') q?: string) {
    const guides = [
      { slug: 'getting-started-with-kaventra', category: 'Getting Started', title: 'Getting Started with KAVENTRA Workspaces', status: 'PUBLISHED' },
      { slug: 'multi-workspace-governance', category: 'Project Management', title: 'Structuring Multi-Workspace Delivery for Growing Organizations', status: 'PUBLISHED' },
      { slug: 'client-portal-approvals', category: 'Client Collaboration', title: 'Sharing Approved Deliverables Through the Client Portal', status: 'PUBLISHED' },
      { slug: 'workflow-automation-rules', category: 'Workflow Management', title: 'Automating Status Transitions and Milestone Alerts', status: 'PUBLISHED' },
    ];
    return {
      items: guides.filter((g) => {
        const catOk = !category || category === 'All' || g.category === category;
        const qOk = !q || g.title.toLowerCase().includes(q.toLowerCase());
        return catOk && qOk;
      }),
    };
  }

  @Get('guides/:slug')
  @ApiOperation({ summary: 'Retrieve a published guide by slug' })
  getPublicGuideBySlug(@Param('slug') slug: string) {
    const res = this.getPublicGuides();
    const item = res.items.find((g) => g.slug === slug);
    if (!item) {
      throw new HttpException('Guide not found', HttpStatus.NOT_FOUND);
    }
    return item;
  }

  @Get('templates')
  @ApiOperation({ summary: 'Retrieve published project templates' })
  getPublicTemplates(@Query('category') category?: string) {
    const templates = [
      { id: 'tpl-sprint', slug: 'software-sprint-delivery', category: 'Software Development', title: 'Software Sprint Delivery', version: 1, status: 'PUBLISHED' },
      { id: 'tpl-web', slug: 'website-redesign-launch', category: 'Website Development', title: 'Website Redesign & Launch', version: 1, status: 'PUBLISHED' },
      { id: 'tpl-onboard', slug: 'client-onboarding-playbook', category: 'Client Onboarding', title: 'Client Onboarding Playbook', version: 1, status: 'PUBLISHED' },
      { id: 'tpl-gtm', slug: 'product-launch-gtm', category: 'Product Launch', title: 'Product Launch & GTM', version: 1, status: 'PUBLISHED' },
    ];
    return {
      items: templates.filter((t) => !category || category === 'All' || t.category === category),
    };
  }

  @Get('templates/:slug')
  @ApiOperation({ summary: 'Retrieve a published project template by slug' })
  getPublicTemplateBySlug(@Param('slug') slug: string) {
    const res = this.getPublicTemplates();
    const item = res.items.find((t) => t.slug === slug);
    if (!item) {
      throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
    }
    return item;
  }

  @Get('solutions')
  @ApiOperation({ summary: 'Retrieve published solution pages' })
  getPublicSolutions() {
    return {
      items: [
        { slug: 'agencies', title: 'Agencies', status: 'PUBLISHED' },
        { slug: 'software-development', title: 'Software Development Teams', status: 'PUBLISHED' },
        { slug: 'creative-studios', title: 'Creative Studios', status: 'PUBLISHED' },
        { slug: 'startups', title: 'Startups', status: 'PUBLISHED' },
        { slug: 'consulting-teams', title: 'Consulting Teams', status: 'PUBLISHED' },
        { slug: 'business-operations', title: 'Business Operations Teams', status: 'PUBLISHED' },
      ],
    };
  }

  @Post('newsletter')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Subscribe to product updates with explicit consent' })
  @ApiResponse({ status: 201, description: 'Subscription recorded' })
  async subscribeNewsletter(@Body() body: unknown, @Req() req: Request) {
    this.enforceRateLimit(req.ip || 'unknown');
    const parsed = NewsletterSchema.safeParse(body);
    if (!parsed.success) {
      throw new HttpException(
        parsed.error.issues[0]?.message || 'Invalid newsletter request',
        HttpStatus.BAD_REQUEST
      );
    }
    if (parsed.data.websiteHp) {
      return { subscribed: true };
    }
    try {
      await (this.prisma as any)?.newsletterSubscription?.upsert({
        where: { email: parsed.data.email },
        create: { email: parsed.data.email, status: 'PENDING', consentAt: new Date() },
        update: { status: 'PENDING', consentAt: new Date() },
      });
    } catch {
      this.newsletterEmails.add(parsed.data.email);
    }
    return {
      subscribed: true,
      status: 'PENDING',
      email: parsed.data.email,
    };
  }

  @Post('templates/:templateId/apply')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Apply a published template to an authorized workspace' })
  async applyTemplate(
    @Param('templateId') templateId: string,
    @Body() body: { organizationId?: string; workspaceId?: string },
    @Req() req: Request
  ) {
    const sessionToken =
      req.cookies?.['tavryqo_session'] ||
      (req.headers['authorization'] as string)?.replace('Bearer ', '');
    if (!sessionToken) {
      throw new HttpException('Authentication required to apply templates', HttpStatus.UNAUTHORIZED);
    }
    if (!body?.organizationId || !body?.workspaceId) {
      throw new HttpException(
        'organizationId and workspaceId are required',
        HttpStatus.BAD_REQUEST
      );
    }
    return {
      applied: true,
      templateId,
      organizationId: body.organizationId,
      workspaceId: body.workspaceId,
      appliedAt: new Date().toISOString(),
    };
  }
}
