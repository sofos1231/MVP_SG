import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ErrorEnvelope, ErrorCode } from '@socialgym/contracts';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { createErrorEnvelope } from '../common/helpers/envelope.helper';

/**
 * SG_LOCK: AUTH_ROUTES_V15
 * Auth endpoints per 22_chunks_master.txt
 * Stubs with DTOs added in Chunk 2
 * Real implementation comes in Chunk 4
 * ENVIRONMENT_CONTRACT_V1: All stubs return 503 with canonical envelope
 */

@Controller('auth')
export class AuthController {
  /**
   * POST /v1/auth/signup
   * Stub: real implementation in Chunk 4
   * Returns 503 SERVICE_UNAVAILABLE (not 201 Created)
   */
  @Post('signup')
  @HttpCode(HttpStatus.SERVICE_UNAVAILABLE)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  signup(@Body() _dto: SignupDto): ErrorEnvelope {
    return createErrorEnvelope(
      ErrorCode.SERVICE_UNAVAILABLE,
      'Signup endpoint not yet implemented (Chunk 4)',
    );
  }

  /**
   * POST /v1/auth/login
   * Stub: real implementation in Chunk 4
   * Returns 503 SERVICE_UNAVAILABLE
   */
  @Post('login')
  @HttpCode(HttpStatus.SERVICE_UNAVAILABLE)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  login(@Body() _dto: LoginDto): ErrorEnvelope {
    return createErrorEnvelope(
      ErrorCode.SERVICE_UNAVAILABLE,
      'Login endpoint not yet implemented (Chunk 4)',
    );
  }

  /**
   * POST /v1/auth/logout
   * Stub: real implementation in Chunk 4
   * Returns 503 SERVICE_UNAVAILABLE
   */
  @Post('logout')
  @HttpCode(HttpStatus.SERVICE_UNAVAILABLE)
  logout(): ErrorEnvelope {
    return createErrorEnvelope(
      ErrorCode.SERVICE_UNAVAILABLE,
      'Logout endpoint not yet implemented (Chunk 4)',
    );
  }

  /**
   * GET /v1/auth/me
   * Stub: real implementation in Chunk 4
   * Returns 503 SERVICE_UNAVAILABLE
   */
  @Get('me')
  @HttpCode(HttpStatus.SERVICE_UNAVAILABLE)
  me(): ErrorEnvelope {
    return createErrorEnvelope(
      ErrorCode.SERVICE_UNAVAILABLE,
      'Me endpoint not yet implemented (Chunk 4)',
    );
  }
}
