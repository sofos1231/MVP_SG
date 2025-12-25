import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards, Request, Inject } from '@nestjs/common';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { AuthGuard, AuthenticatedRequest } from './guards/auth.guard';

/**
 * SG_LOCK: AUTH_ROUTES_V15
 * Chunk 4: Real auth implementation (replaces Chunk 2 stubs)
 * ENVIRONMENT_CONTRACT_V1: All responses use canonical envelopes (via ResponseInterceptor)
 *
 * Endpoints:
 * - POST /v1/auth/signup → Create user + auto-login
 * - POST /v1/auth/login → Validate credentials + create session
 * - POST /v1/auth/logout → Revoke current session
 * - GET /v1/auth/me → Get current user info
 */

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {
    console.log('[AuthController] Constructor - authService:', authService);
    console.log('[AuthController] Constructor - this.authService:', this.authService);
    console.log('[AuthController] Constructor - typeof authService:', typeof authService);
  }

  /**
   * POST /v1/auth/signup
   * Create new user account and auto-login
   * - Validates email + password (via SignupDto)
   * - Creates user with hashed password
   * - Issues JWT token with new session
   * Returns: { user: { id, email, createdAt }, token }
   */
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(@Body() dto: SignupDto) {
    const result = await this.authService.createUser(dto.email, dto.password);
    return result; // ResponseInterceptor wraps in SuccessEnvelope
  }

  /**
   * POST /v1/auth/login
   * Authenticate user and create new session
   * - Validates credentials
   * - Revokes all existing sessions (single-active-session enforcement)
   * - Issues new JWT token
   * Returns: { user: { id, email, createdAt }, token }
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.validateUserCredentials(dto.email, dto.password);
    return result; // ResponseInterceptor wraps in SuccessEnvelope
  }

  /**
   * POST /v1/auth/logout
   * Revoke current session (invalidate token)
   * - Requires authentication (AuthGuard)
   * - Marks current session as revoked
   * - Token becomes invalid for future requests
   * Returns: { success: true }
   */
  @Post('logout')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req: AuthenticatedRequest) {
    await this.authService.revokeSession(req.sessionId);
    return { success: true }; // ResponseInterceptor wraps in SuccessEnvelope
  }

  /**
   * GET /v1/auth/me
   * Get current authenticated user info
   * - Requires authentication (AuthGuard)
   * Returns: { user: { id, email, createdAt }, session: { id, createdAt } }
   */
  @Get('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async me(@Request() req: AuthenticatedRequest) {
    const result = await this.authService.getMe(req.sessionId);
    return result; // ResponseInterceptor wraps in SuccessEnvelope
  }
}
