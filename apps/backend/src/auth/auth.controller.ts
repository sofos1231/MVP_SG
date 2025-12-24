import { Controller, Get, Post, Body } from '@nestjs/common';
import { ErrorEnvelope, ErrorCode } from '@socialgym/contracts';

/**
 * SG_LOCK: AUTH_ROUTES_V15
 * Auth endpoints per 22_chunks_master.txt
 * These are STUBS for Chunk 1 bootstrap
 * Real implementation comes in Chunk 4
 */

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface SignupRequest {
  email: string;
  password: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface LoginRequest {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  /**
   * POST /v1/auth/signup
   * Stub: real implementation in Chunk 4
   */
  @Post('signup')
  signup(@Body() _body: SignupRequest): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Signup endpoint not yet implemented (Chunk 4)',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  /**
   * POST /v1/auth/login
   * Stub: real implementation in Chunk 4
   */
  @Post('login')
  login(@Body() _body: LoginRequest): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Login endpoint not yet implemented (Chunk 4)',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  /**
   * POST /v1/auth/logout
   * Stub: real implementation in Chunk 4
   */
  @Post('logout')
  logout(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Logout endpoint not yet implemented (Chunk 4)',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }

  /**
   * GET /v1/auth/me
   * Stub: real implementation in Chunk 4
   */
  @Get('me')
  me(): ErrorEnvelope {
    return {
      ok: false,
      error: {
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: 'Me endpoint not yet implemented (Chunk 4)',
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }
}
