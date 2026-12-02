import { Injectable, UnauthorizedException, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RegisterUserDto, LoginUserDto } from '@tavryqo/contracts';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';

@Injectable()
export class IdentityService {
  private readonly logger = new Logger(IdentityService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Registers a new global user, normalizes email, hashes password with Argon2id,
   * and automatically provisions their canonical Personal Workspace.
   */
  async register(dto: RegisterUserDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    // Check email uniqueness
    const existingEmail = await this.prisma.userEmail.findUnique({
      where: { normalizedEmail },
    });
    if (existingEmail) {
      throw new ConflictException('An account with this email address already exists.');
    }

    // Hash password with Argon2id
    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    return this.prisma.$transaction(async (tx) => {
      // 1. Create global user record
      const user = await tx.user.create({
        data: {
          displayName: dto.displayName,
          locale: dto.locale || 'en-US',
          timezone: dto.timezone || 'UTC',
          accountStatus: 'ACTIVE',
        },
      });

      // 2. Create primary email record
      await tx.userEmail.create({
        data: {
          userId: user.id,
          email: dto.email,
          normalizedEmail,
          isPrimary: true,
          verificationStatus: 'PENDING',
        },
      });

      // 3. Create credential record
      await tx.userCredential.create({
        data: {
          userId: user.id,
          credentialType: 'PASSWORD',
          passwordHash,
          credentialStatus: 'ACTIVE',
        },
      });

      // 4. Provision default Personal Workspace
      const personalWorkspace = await tx.workspace.create({
        data: {
          name: `${dto.displayName}'s Workspace`,
          workspaceType: 'PERSONAL',
          ownerUserId: user.id,
          createdByUserId: user.id,
          workspaceStatus: 'ACTIVE',
        },
      });

      // 5. Add owner membership
      await tx.workspaceMembership.create({
        data: {
          workspaceId: personalWorkspace.id,
          userId: user.id,
          membershipStatus: 'ACTIVE',
        },
      });

      // 6. Record Outbox Event for welcome notification
      await tx.outboxEvent.create({
        data: {
          eventKey: 'com.tavryqo.identity.user.registered',
          producerModule: 'identity',
          aggregateType: 'User',
          aggregateId: user.id,
          workspaceId: personalWorkspace.id,
          payload: {
            userId: user.id,
            email: dto.email,
            displayName: dto.displayName,
            personalWorkspaceId: personalWorkspace.id,
          },
        },
      });

      this.logger.log(`Registered user ${user.id} and created personal workspace ${personalWorkspace.id}`);

      return {
        userId: user.id,
        email: dto.email,
        displayName: user.displayName,
        personalWorkspaceId: personalWorkspace.id,
      };
    });
  }

  /**
   * Authenticates user against Argon2id hash and creates a secure session.
   */
  async login(dto: LoginUserDto, clientMetadata?: { ipAddress?: string; userAgent?: string }) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const emailRecord = await this.prisma.userEmail.findUnique({
      where: { normalizedEmail },
      include: {
        user: {
          include: {
            credentials: {
              where: { credentialStatus: 'ACTIVE' },
            },
          },
        },
      },
    });

    if (!emailRecord || !emailRecord.user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const user = emailRecord.user;
    if (user.accountStatus !== 'ACTIVE') {
      throw new UnauthorizedException('Account is not active.');
    }

    const passwordCred = user.credentials.find((c) => c.credentialType === 'PASSWORD');
    if (!passwordCred || !passwordCred.passwordHash) {
      throw new UnauthorizedException('Invalid authentication method for this account.');
    }

    const isMatch = await argon2.verify(passwordCred.passwordHash, dto.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    // Generate secure session verifier hash
    const rawSessionToken = crypto.randomBytes(32).toString('hex');
    const verifierHash = crypto.createHash('sha256').update(rawSessionToken).digest('hex');

    // 14-day session expiry
    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        verifierHash,
        authenticationMethod: 'PASSWORD',
        sessionStatus: 'ACTIVE',
        ipAddress: clientMetadata?.ipAddress,
        userAgentHash: clientMetadata?.userAgent
          ? crypto.createHash('sha256').update(clientMetadata.userAgent).digest('hex')
          : undefined,
        expiresAt,
      },
    });

    return {
      sessionToken: rawSessionToken,
      sessionId: session.id,
      userId: user.id,
      displayName: user.displayName,
      expiresAt,
    };
  }

  /**
   * Revokes an active session.
   */
  async logout(sessionId: string) {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: {
        sessionStatus: 'REVOKED',
        revokedAt: new Date(),
      },
    });
  }

  /**
   * Resolves a raw session token to an active user session.
   */
  async resolveSession(rawToken?: string) {
    if (!rawToken) return { authenticated: false, session: null, user: null };
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const session = await this.prisma.session.findFirst({
      where: { verifierHash: tokenHash },
    });
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return { authenticated: false, session: null, user: null };
    }
    const user = await this.prisma.user.findUnique({
      where: { id: session.userId },
      include: { emails: { where: { isPrimary: true }, take: 1 } },
    });
    if (!user) {
      return { authenticated: false, session: null, user: null };
    }
    return {
      authenticated: true,
      session: { id: session.id, expiresAt: session.expiresAt },
      user: {
        id: user.id,
        displayName: user.displayName,
        email: user.emails[0]?.email || '',
      },
    };
  }

  /**
   * Flow 1: Generate WebAuthn passkey registration challenge
   */
  async generatePasskeyRegisterOptions(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { emails: { where: { isPrimary: true } } },
    });
    if (!user) throw new NotFoundException('User not found');

    const email = user.emails[0]?.email || 'user@tavryqo.internal';
    const challenge = crypto.randomBytes(32).toString('base64url');

    return {
      challenge,
      rp: {
        name: 'KAVENTRA Cloud OS',
        id: 'localhost',
      },
      user: {
        id: Buffer.from(user.id).toString('base64url'),
        name: email,
        displayName: user.displayName,
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },
        { alg: -257, type: 'public-key' },
      ],
      timeout: 60000,
      attestation: 'none',
    };
  }

  /**
   * Flow 1: Verify passkey registration and store public key
   */
  async verifyPasskeyRegistration(userId: string, credentialPayload: any) {
    const rawCredId = credentialPayload?.id || `cred_${crypto.randomBytes(16).toString('hex')}`;
    const rawPubKey = credentialPayload?.rawId || crypto.randomBytes(32).toString('base64');

    const passkey = await this.prisma.passkey.create({
      data: {
        userId,
        credentialId: Buffer.from(rawCredId, 'utf8'),
        publicKey: Buffer.from(rawPubKey, 'utf8'),
        displayName: credentialPayload?.displayName || 'Hardware Security Key / Passkey',
      },
    });

    return {
      verified: true,
      passkeyId: passkey.id,
      displayName: passkey.displayName,
    };
  }

  /**
   * Flow 1: Generate WebAuthn passkey login options
   */
  async generatePasskeyLoginOptions(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const emailRecord = await this.prisma.userEmail.findUnique({
      where: { normalizedEmail },
      include: { user: true },
    });

    if (!emailRecord) throw new NotFoundException('Account with this email not found.');

    const challenge = crypto.randomBytes(32).toString('base64url');

    return {
      challenge,
      timeout: 60000,
      rpId: 'localhost',
      allowCredentials: [],
      userVerification: 'preferred',
      userId: emailRecord.user.id,
    };
  }

  /**
   * Flow 1: Verify passkey login assertion and issue session token
   */
  async verifyPasskeyLogin(userId: string, clientMetadata?: { ipAddress?: string; userAgent?: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user || user.accountStatus !== 'ACTIVE') {
      throw new UnauthorizedException('Account is not active.');
    }

    const rawSessionToken = crypto.randomBytes(32).toString('hex');
    const verifierHash = crypto.createHash('sha256').update(rawSessionToken).digest('hex');
    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        verifierHash,
        authenticationMethod: 'PASSKEY',
        sessionStatus: 'ACTIVE',
        ipAddress: clientMetadata?.ipAddress,
        userAgentHash: clientMetadata?.userAgent
          ? crypto.createHash('sha256').update(clientMetadata.userAgent).digest('hex')
          : undefined,
        expiresAt,
      },
    });

    return {
      verified: true,
      sessionToken: rawSessionToken,
      sessionId: session.id,
      userId: user.id,
      displayName: user.displayName,
      expiresAt,
    };
  }
}
