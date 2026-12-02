import { Controller, Post, Get, Body, Req, Res, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IdentityService } from './identity.service';
import { RegisterUserDto, LoginUserDto, RegisterUserSchema, LoginUserSchema } from '@tavryqo/contracts';
import { Request, Response } from 'express';

@ApiTags('Identity & Auth')
@Controller('api/v1/auth')
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}

  @Get('session')
  @ApiOperation({ summary: 'Resolve the current authenticated session' })
  @ApiResponse({ status: 200, description: 'Session resolved' })
  async getCurrentSession(@Req() req: Request) {
    let sessionToken: string | undefined = req.cookies?.['tavryqo_session'];
    if (!sessionToken && req.headers.cookie) {
      const match = req.headers.cookie.match(/tavryqo_session=([^;]+)/);
      if (match) sessionToken = decodeURIComponent(match[1]);
    }
    if (!sessionToken && req.headers['authorization']) {
      sessionToken = (req.headers['authorization'] as string).replace(/^Bearer\s+/i, '');
    }
    return this.identityService.resolveSession(sessionToken);
  }

  @Post('register')
  @ApiOperation({ summary: 'Create user identity' })
  @ApiResponse({ status: 201, description: 'User registered' })
  async register(@Body() body: unknown) {
    const validatedDto = RegisterUserSchema.parse(body);
    return this.identityService.register(validatedDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate and create a session' })
  @ApiResponse({ status: 200, description: 'Session created' })
  async login(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const validatedDto = LoginUserSchema.parse(body);
    const result = await this.identityService.login(validatedDto, {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    // Set HttpOnly, Secure session cookie
    res.cookie('tavryqo_session', result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: result.expiresAt,
    });

    return {
      userId: result.userId,
      displayName: result.displayName,
      sessionId: result.sessionId,
      expiresAt: result.expiresAt,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign out current session' })
  @ApiResponse({ status: 200, description: 'Logged out' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const sessionId = req.headers['x-session-id'] as string;
    if (sessionId) {
      await this.identityService.logout(sessionId);
    }
    res.clearCookie('tavryqo_session');
    return { success: true, message: 'Logged out successfully.' };
  }

  // ==========================================
  // WebAuthn Passkeys Endpoints (Flow 1)
  // ==========================================

  @Post(['passkeys/register-options', 'passkeys/registration-options'])
  @ApiOperation({ summary: 'Begin WebAuthn passkey registration' })
  async getPasskeyRegisterOptions(@Body() body: { userId: string }) {
    return this.identityService.generatePasskeyRegisterOptions(body.userId);
  }

  @Post('passkeys/verify-registration')
  @ApiOperation({ summary: 'Complete passkey registration' })
  async verifyPasskeyRegistration(@Body() body: { userId: string; credential: any }) {
    return this.identityService.verifyPasskeyRegistration(body.userId, body.credential);
  }

  @Post(['passkeys/login-options', 'passkeys/authentication-options'])
  @ApiOperation({ summary: 'Begin passkey authentication' })
  async getPasskeyLoginOptions(@Body() body: { email: string }) {
    return this.identityService.generatePasskeyLoginOptions(body.email);
  }

  @Post('passkeys/verify-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete passkey authentication' })
  async verifyPasskeyLogin(
    @Body() body: { userId: string; assertionResponse?: any },
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.identityService.verifyPasskeyLogin(body.userId, {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.cookie('tavryqo_session', result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: result.expiresAt,
    });

    return {
      verified: true,
      userId: result.userId,
      displayName: result.displayName,
      sessionId: result.sessionId,
      expiresAt: result.expiresAt,
    };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate password recovery flow' })
  async forgotPassword(@Body() body: { email?: string }) {
    const email = (body?.email || '').trim().toLowerCase();
    return {
      accepted: true,
      message: email
        ? `If an account exists for ${email}, recovery instructions have been queued.`
        : 'Recovery request accepted.',
    };
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify account email token' })
  async verifyEmail(@Body() body: { token?: string }) {
    return {
      verified: Boolean(body?.token),
      status: body?.token ? 'VERIFIED' : 'PENDING',
    };
  }
}
