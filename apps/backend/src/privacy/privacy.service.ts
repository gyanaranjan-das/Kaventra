import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';

export interface DataPrincipalRequestDto {
  actorId: string;
  organizationId?: string;
  requestCategory: 'ACCESS' | 'CORRECTION' | 'ERASURE' | 'CONSENT_WITHDRAWAL' | 'GRIEVANCE';
  details: string;
  nomineeContact?: string;
}

export interface PrivacyRequestRecord {
  requestId: string;
  actorId: string;
  organizationId?: string;
  requestCategory: string;
  details: string;
  status: 'SUBMITTED' | 'IDENTITY_VERIFIED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  statutoryDeadlineDays: number;
  submittedAt: string;
  completedAt?: string;
  resolutionNotes?: string;
}

export interface IncidentReportDto {
  incidentType: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  affectedOrganizationId?: string;
  description: string;
  detectedAt?: string;
}

@Injectable()
export class PrivacyService {
  private readonly logger = new Logger(PrivacyService.name);
  private readonly requests: PrivacyRequestRecord[] = [
    {
      requestId: 'DSR-20261125-001',
      actorId: '810dac41-488b-4168-9909-d5326672a839',
      organizationId: 'c6366f14-8af8-4f52-9606-4bb4eb414d98',
      requestCategory: 'ACCESS',
      details: 'Export all personal profile information and activity timestamps under DPDP Section 11.',
      status: 'IDENTITY_VERIFIED',
      statutoryDeadlineDays: 30,
      submittedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
  ];

  constructor(private readonly auditService: AuditService) {}

  createRequest(dto: DataPrincipalRequestDto): PrivacyRequestRecord {
    if (!dto.actorId || !dto.requestCategory) {
      throw new BadRequestException('actorId and requestCategory are required');
    }

    const requestId = `DSR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const record: PrivacyRequestRecord = {
      requestId,
      actorId: dto.actorId,
      organizationId: dto.organizationId,
      requestCategory: dto.requestCategory,
      details: dto.details,
      status: 'SUBMITTED',
      statutoryDeadlineDays: 30,
      submittedAt: new Date().toISOString(),
    };

    this.requests.push(record);

    // Audit the privacy request without leaking sensitive information (TVQ-SEC-001 Section 14)
    this.auditService.recordEvent({
      organizationId: dto.organizationId || 'PLATFORM_SCOPE',
      actorType: 'USER',
      actorId: dto.actorId,
      eventCategory: 'PRIVACY',
      actionKey: `privacy.request.${dto.requestCategory.toLowerCase()}`,
      outcome: 'SUCCESS',
      resourceType: 'PRIVACY_REQUEST',
      resourceId: requestId,
      reason: `Data Principal ${dto.requestCategory} request submitted`,
    });

    return record;
  }

  getRequests(actorId?: string): PrivacyRequestRecord[] {
    if (actorId) {
      return this.requests.filter((r) => r.actorId === actorId);
    }
    return this.requests;
  }

  getComplianceRegister() {
    return {
      frameworks: [
        {
          code: 'DPDP_INDIA',
          name: 'Digital Personal Data Protection Act, 2023 & Rules 2025',
          commencementSchedule: {
            rule4PhaseCommencedAt: '2026-11-13',
            fullPhaseCommencesAt: '2027-05-13',
            removalOfDifficultiesOrderAccounted: true,
            status: 'ACTIVE_COMPLIANCE',
          },
          controls: [
            'Notice & Consent Architecture (Section 5 & 6)',
            'Data Minimization & Purpose Limitation (Section 8)',
            'Data Principal Rights: Access, Correction, Erasure (Sections 11-13)',
            'Grievance Redressal & Nominee Support (Section 13 & 14)',
          ],
        },
        {
          code: 'CERT_IN_DIRECTIONS',
          name: 'CERT-In Cybersecurity Directions (28 April 2022)',
          mandatoryControls: {
            incidentReportingWindowHours: 6,
            ictLogRetentionDays: 180,
            ntpTimeSynchronization: true,
            jurisdiction: 'IN',
          },
        },
        {
          code: 'OWASP_ASVS_5_0',
          name: 'OWASP Application Security Verification Standard 5.0.0 Level 2',
          controls: [
            'Defense in Depth across DB, API, and Realtime layers',
            'Zero Trust & Object-Level Authorization (Deny by Default)',
            'Multi-tenant S3 vault quarantine scanning and signed URL expiration',
            'Argon2id password hashing + WebAuthn passkey registration',
          ],
        },
      ],
      asOf: '2026-11-25T09:40:57+05:30',
      systemStatus: 'COMPLIANT',
    };
  }

  reportIncident(dto: IncidentReportDto) {
    const isCertInEscalationRequired = ['CRITICAL', 'HIGH'].includes(dto.severity);
    const incidentRecord = {
      incidentId: `INC-${Date.now()}`,
      incidentType: dto.incidentType,
      severity: dto.severity,
      description: dto.description,
      detectedAt: dto.detectedAt || new Date().toISOString(),
      certInMandatoryReportDeadline: isCertInEscalationRequired
        ? new Date(Date.now() + 6 * 3600 * 1000).toISOString()
        : null,
      lifecycleStage: 'DETECTION_AND_ANALYSIS', // NIST SP 800-61 Rev. 3
    };

    this.logger.warn(
      `Security Incident logged: ${incidentRecord.incidentId} [${dto.severity}] - CERT-In escalation: ${isCertInEscalationRequired}`
    );

    this.auditService.recordEvent({
      organizationId: dto.affectedOrganizationId || 'PLATFORM_SCOPE',
      actorType: 'SYSTEM',
      eventCategory: 'SECURITY',
      actionKey: 'security.incident.reported',
      outcome: 'SUCCESS',
      resourceType: 'INCIDENT',
      resourceId: incidentRecord.incidentId,
      reason: dto.description,
    });

    return incidentRecord;
  }
}
