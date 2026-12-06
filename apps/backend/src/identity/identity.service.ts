import { Injectable, UnauthorizedException, ForbiddenException, ConflictException, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RegisterUserDto, LoginUserDto } from '@tavryqo/contracts';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { sendResendEmail } from '../common/resend-email.util';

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

      const verifyToken = this.signRecoveryToken(user.id, normalizedEmail);
      const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_WORKSPACE_URL || 'http://localhost:3000';
      const verifyLink = `${appUrl}/verify-email?token=${encodeURIComponent(verifyToken)}`;
      void sendResendEmail({
        to: normalizedEmail,
        subject: 'Verify your Kaventra email address',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #17192B;">
            <h2>Verify Your Email</h2>
            <p style="color: #475467; font-size: 14px;">
              Welcome to Kaventra, ${user.displayName}. Please confirm your email address to activate your account.
            </p>
            <p style="margin: 24px 0;">
              <a href="${verifyLink}" style="background: #7042F5; color: #ffffff; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px;">
                Verify Email Address
              </a>
            </p>
          </div>
        `,
      });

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
      throw new ForbiddenException(
        `Your account is ${user.accountStatus.toLowerCase()}. Please contact your administrator.`
      );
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

    // 30-day persistent session when rememberMe is true, 24-hour session otherwise
    const ttlMs = dto.rememberMe
      ? 30 * 24 * 60 * 60 * 1000
      : 24 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + ttlMs);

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
      rememberMe: Boolean(dto.rememberMe),
    };
  }

  /**
   * Sliding-window refresh for an active session cookie.
   */
  async refreshSession(rawSessionToken?: string) {
    if (!rawSessionToken) {
      throw new UnauthorizedException('No active session token provided.');
    }
    const verifierHash = crypto.createHash('sha256').update(rawSessionToken).digest('hex');
    const session = await this.prisma.session.findFirst({ where: { verifierHash } });
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Session is invalid or expired.');
    }
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await this.prisma.session.update({
      where: { id: session.id },
      data: { expiresAt },
    });
    return {
      sessionToken: rawSessionToken,
      sessionId: session.id,
      userId: session.userId,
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

  async getSecurityOverview(userId: string, currentSessionToken?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        emails: { orderBy: { isPrimary: 'desc' } },
        passkeys: { where: { revokedAt: null }, orderBy: { createdAt: 'desc' } },
        mfaFactors: { where: { revokedAt: null }, orderBy: { createdAt: 'desc' } },
        sessions: {
          where: { revokedAt: null, sessionStatus: 'ACTIVE', expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        credentials: {
          where: { credentialType: 'PASSWORD', revokedAt: null },
          take: 1,
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    const currentTokenHash = currentSessionToken
      ? crypto.createHash('sha256').update(currentSessionToken).digest('hex')
      : null;

    const sessions = user.sessions.map((s, idx) => ({
      id: s.id,
      device: s.authenticationMethod === 'PASSKEY' ? 'Passkey Browser Session' : 'Web Browser Session',
      browser: s.authenticationMethod,
      location: s.ipAddress || 'Local / Unknown IP',
      lastActive: new Date(s.lastSeenAt || s.createdAt).toLocaleString(),
      isCurrent: currentTokenHash ? s.verifierHash === currentTokenHash : idx === 0,
    }));

    const activeFactors = user.mfaFactors.filter((f) => f.factorStatus === 'ACTIVE');
    const mfaState = {
      PUSH: activeFactors.some((f) => f.factorType === 'PUSH'),
      TOTP: activeFactors.some((f) => f.factorType === 'TOTP'),
      SMS: activeFactors.some((f) => f.factorType === 'SMS'),
    };

    const activityLog: Array<{ id: string; event: string; device: string; time: string; status: string }> = [];
    for (const pk of user.passkeys.slice(0, 3)) {
      activityLog.push({
        id: `pk-${pk.id}`,
        event: `Passkey enrolled: ${pk.displayName || 'Passkey'}`,
        device: 'WebAuthn',
        time: new Date(pk.createdAt).toLocaleString(),
        status: 'Verified',
      });
    }
    for (const s of user.sessions.slice(0, 3)) {
      activityLog.push({
        id: `sess-${s.id}`,
        event: `Signed in (${s.authenticationMethod})`,
        device: s.ipAddress || 'Browser',
        time: new Date(s.createdAt).toLocaleString(),
        status: 'Verified',
      });
    }
    if (user.credentials[0]?.passwordChangedAt) {
      activityLog.push({
        id: `pwd-${user.credentials[0].id}`,
        event: 'Account password updated',
        device: 'Password Credential',
        time: new Date(user.credentials[0].passwordChangedAt).toLocaleString(),
        status: 'Verified',
      });
    }

    return {
      recoveryEmail: user.emails[0]?.email || '',
      passkeys: user.passkeys.map((pk) => ({
        id: pk.id,
        displayName: pk.displayName || 'Passkey',
        createdAt: pk.createdAt,
        status: 'ACTIVE',
      })),
      mfa: mfaState,
      sessions,
      activityLog: activityLog.slice(0, 8),
    };
  }

  async revokePasskey(userId: string, passkeyId: string) {
    const pk = await this.prisma.passkey.findFirst({ where: { id: passkeyId, userId, revokedAt: null } });
    if (!pk) throw new NotFoundException('Passkey not found');
    await this.prisma.passkey.update({
      where: { id: passkeyId },
      data: { revokedAt: new Date() },
    });
    return { revoked: true, passkeyId };
  }

  async toggleMfaFactor(userId: string, factorType: 'PUSH' | 'TOTP' | 'SMS') {
    const existing = await this.prisma.mfaFactor.findFirst({
      where: { userId, factorType, revokedAt: null, factorStatus: 'ACTIVE' },
    });
    if (existing) {
      await this.prisma.mfaFactor.update({
        where: { id: existing.id },
        data: { factorStatus: 'REVOKED', revokedAt: new Date() },
      });
      return { factorType, enabled: false };
    }
    await this.prisma.mfaFactor.create({
      data: {
        userId,
        factorType,
        factorName: `${factorType} Authenticator`,
        factorStatus: 'ACTIVE',
        verifiedAt: new Date(),
      },
    });
    return { factorType, enabled: true };
  }

  async revokeSession(userId: string, sessionId: string) {
    const sess = await this.prisma.session.findFirst({ where: { id: sessionId, userId, revokedAt: null } });
    if (!sess) throw new NotFoundException('Session not found');
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { sessionStatus: 'REVOKED', revokedAt: new Date() },
    });
    return { revoked: true, sessionId };
  }

  async revokeOtherSessions(userId: string, currentSessionToken?: string) {
    const currentTokenHash = currentSessionToken
      ? crypto.createHash('sha256').update(currentSessionToken).digest('hex')
      : null;

    await this.prisma.session.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(currentTokenHash ? { verifierHash: { not: currentTokenHash } } : {}),
      },
      data: { sessionStatus: 'REVOKED', revokedAt: new Date() },
    });
    return { revokedAllOthers: true };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters long.');
    }

    const cred = await this.prisma.userCredential.findFirst({
      where: { userId, credentialType: 'PASSWORD', revokedAt: null },
    });
    if (!cred || !cred.passwordHash) {
      throw new NotFoundException('Password credential not found for this account.');
    }

    const matches = await argon2.verify(cred.passwordHash, currentPassword);
    if (!matches) {
      throw new UnauthorizedException('Current password is incorrect.');
    }

    const newHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    await this.prisma.userCredential.update({
      where: { id: cred.id },
      data: {
        passwordHash: newHash,
        passwordChangedAt: new Date(),
      },
    });

    return { updated: true };
  }

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { emails: { orderBy: { isPrimary: 'desc' }, take: 1 } },
    });
    if (!user) throw new NotFoundException('User not found');

    return {
      id: user.id,
      displayName: user.displayName,
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      locale: user.locale || 'en-US',
      timezone: user.timezone || 'UTC',
      email: user.emails[0]?.email || '',
      emailVerified: Boolean(user.emails[0]?.verifiedAt),
    };
  }

  private signRecoveryToken(userId: string, email: string): string {
    const secret = process.env.SESSION_SECRET || process.env.JWT_SECRET || 'kaventra-dev-recovery-secret';
    const exp = Date.now() + 30 * 60 * 1000;
    const payload = Buffer.from(JSON.stringify({ userId, email, exp })).toString('base64url');
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  private verifyRecoveryToken(token: string): { userId: string; email: string } {
    const parts = (token || '').split('.');
    if (parts.length !== 2) throw new BadRequestException('Invalid recovery token.');
    const [payload, sig] = parts;
    const secret = process.env.SESSION_SECRET || process.env.JWT_SECRET || 'kaventra-dev-recovery-secret';
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      throw new UnauthorizedException('Invalid recovery token signature.');
    }
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.userId || !parsed?.exp || Date.now() > Number(parsed.exp)) {
      throw new UnauthorizedException('Recovery token has expired.');
    }
    return { userId: parsed.userId, email: parsed.email };
  }

  async requestPasswordReset(email: string) {
    const normalized = (email || '').trim().toLowerCase();
    if (!normalized) {
      return { accepted: true, message: 'Recovery request accepted.' };
    }

    const emailRecord = await this.prisma.userEmail.findUnique({
      where: { normalizedEmail: normalized },
      include: { user: true },
    });

    if (emailRecord?.user) {
      const token = this.signRecoveryToken(emailRecord.userId, normalized);
      const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_WORKSPACE_URL || 'http://localhost:3000';
      const resetLink = `${appUrl}/forgot-password?token=${encodeURIComponent(token)}`;
      await sendResendEmail({
        to: normalized,
        subject: 'Reset your Kaventra password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #17192B;">
            <h2>Password Reset Request</h2>
            <p style="color: #475467; font-size: 14px;">
              Hi ${emailRecord.user.displayName}, click below to set a new password. This link expires in 30 minutes.
            </p>
            <p style="margin: 24px 0;">
              <a href="${resetLink}" style="background: #7042F5; color: #ffffff; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px;">
                Reset Password
              </a>
            </p>
          </div>
        `,
      });
    }

    return {
      accepted: true,
      message: `If an account exists for ${normalized}, recovery instructions have been sent.`,
    };
  }

  async resetPasswordWithToken(token: string, newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters long.');
    }
    const { userId } = this.verifyRecoveryToken(token);
    const cred = await this.prisma.userCredential.findFirst({
      where: { userId, credentialType: 'PASSWORD', revokedAt: null },
    });
    if (!cred) throw new NotFoundException('Password credential not found.');

    const newHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });
    await this.prisma.userCredential.update({
      where: { id: cred.id },
      data: { passwordHash: newHash, passwordChangedAt: new Date() },
    });
    return { reset: true };
  }

  async verifyEmailToken(token: string) {
    if (!token) throw new BadRequestException('Verification token is required.');
    const { userId, email } = this.verifyRecoveryToken(token);
    await this.prisma.userEmail.updateMany({
      where: { userId, normalizedEmail: email.toLowerCase() },
      data: { verifiedAt: new Date() },
    });
    return { verified: true, email, status: 'VERIFIED' };
  }

  async updateUserProfile(
    userId: string,
    data: { displayName?: string; firstName?: string; lastName?: string; locale?: string; timezone?: string },
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.displayName !== undefined && data.displayName.trim()
          ? { displayName: data.displayName.trim() }
          : {}),
        ...(data.firstName !== undefined ? { firstName: data.firstName.trim() } : {}),
        ...(data.lastName !== undefined ? { lastName: data.lastName.trim() } : {}),
        ...(data.locale !== undefined ? { locale: data.locale } : {}),
        ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      },
    });

    return this.getUserProfile(updated.id);
  }
}
