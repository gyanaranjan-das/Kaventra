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
}
