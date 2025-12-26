import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from '../auth.service';

/**
 * SG_LOCK: AUTH_GUARD_V15
 * Chunk 4: JWT authentication guard
 * ENVIRONMENT_CONTRACT_V1: Bearer token validation + session verification
 *
 * Responsibilities:
 * - Parse Authorization: Bearer <token> header
 * - Verify JWT signature and payload
 * - Load session and verify not revoked
 * - Attach req.user (id, email) and req.sessionId
 *
 * Usage:
 * - Apply to controllers/routes that require authentication
 * - @UseGuards(AuthGuard)
 */

// Extend Express Request to include auth fields
export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    entitlementTier: string;
  };
  sessionId: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    // Extract token from Authorization header
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Missing authorization token');
    }

    try {
      // Verify token and load session + user
      const { userId, sessionId, user } = await this.authService.verifyTokenAndLoadSession(token);

      // Attach to request object
      request.user = {
        id: userId,
        email: user.email,
        entitlementTier: user.entitlementTier || 'FREE',
      };
      request.sessionId = sessionId;

      return true;
    } catch (error) {
      // AuthService throws UnauthorizedException for invalid/expired tokens
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid authentication credentials');
    }
  }

  /**
   * Extract Bearer token from Authorization header
   * Format: "Authorization: Bearer <token>"
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return undefined;
    }

    const [type, token] = authHeader.split(' ');

    if (type !== 'Bearer' || !token) {
      return undefined;
    }

    return token;
  }
}
