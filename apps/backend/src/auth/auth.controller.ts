import { Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ErrorCode, type ErrorEnvelope } from '@socialgym/contracts';

/**
 * SG_LOCK: AUTH_ROUTES_V15
 * Auth endpoints per 22_chunks_master.txt
 * These are STUBS for Chunk 1 bootstrap
 * Real implementation comes in Chunk 4
 */

@Controller('auth')
export class AuthController {
  /**
   * POST /v1/auth/signup
   * Stub: real implementation in Chunk 4
   */
  @Post('signup')
  @HttpCode(503)
  signup(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Signup endpoint not yet implemented (Chunk 4)',
      },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  /**
   * POST /v1/auth/login
   * Stub: real implementation in Chunk 4
   */
  @Post('login')
  @HttpCode(503)
  login(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Login endpoint not yet implemented (Chunk 4)',
      },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  /**
   * POST /v1/auth/logout
   * Stub: real implementation in Chunk 4
   */
  @Post('logout')
  @HttpCode(503)
  logout(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Logout endpoint not yet implemented (Chunk 4)',
      },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  /**
   * GET /v1/auth/me
   * Stub: real implementation in Chunk 4
   */
  @Get('me')
  @HttpCode(503)
  me(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Me endpoint not yet implemented (Chunk 4)',
      },
      meta: { timestamp: new Date().toISOString() },
    };
  }
}
