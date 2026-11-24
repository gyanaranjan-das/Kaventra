import { Controller, Post, Body, Req, Res, HttpCode, HttpStatus } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { RegisterUserDto, LoginUserDto, RegisterUserSchema, LoginUserSchema } from '@tavryqo/contracts';
import { Request, Response } from 'express';

@Controller('api/v1/auth')
export class IdentityController {
  constructor(private readonly identityService: IdentityService) {}

  @Post('register')
  async register(@Body() body: unknown) {
    const validatedDto = RegisterUserSchema.parse(body);
    return this.identityService.register(validatedDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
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

  @Post('passkeys/register-options')
  async getPasskeyRegisterOptions(@Body() body: { userId: string }) {
    return this.identityService.generatePasskeyRegisterOptions(body.userId);
  }

  @Post('passkeys/verify-registration')
  async verifyPasskeyRegistration(@Body() body: { userId: string; credential: any }) {
    return this.identityService.verifyPasskeyRegistration(body.userId, body.credential);
  }

  @Post('passkeys/login-options')
  async getPasskeyLoginOptions(@Body() body: { email: string }) {
    return this.identityService.generatePasskeyLoginOptions(body.email);
  }

  @Post('passkeys/verify-login')
  @HttpCode(HttpStatus.OK)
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
}
