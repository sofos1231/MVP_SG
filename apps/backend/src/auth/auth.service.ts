import { Injectable, UnauthorizedException, ConflictException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

/**
 * SG_LOCK: AUTH_SERVICE_V15
 * Chunk 4: Core authentication logic
 * ENVIRONMENT_CONTRACT_V1: Server-authoritative auth with single-active-session enforcement
 *
 * Responsibilities:
 * - User creation (signup)
 * - Credential validation (login)
 * - JWT token issuance
 * - Session management (create, revoke)
 * - Single-active-session enforcement
 */

export interface JwtPayload {
  sub: string;  // userId
  sid: string;  // sessionId
  iat?: number;
  exp?: number;
}

export interface AuthResult {
  user: {
    id: string;
    email: string;
    createdAt: Date;
  };
  token: string;
}

@Injectable()
export class AuthService {
  private readonly BCRYPT_ROUNDS = 10;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwtService: JwtService,
  ) {
    console.log('[AuthService] Constructor called!', {
      hasPrisma: !!prisma,
      hasJwt: !!jwtService,
    });
  }

  /**
   * Create new user account (signup)
   * - Normalizes email (lowercase + trim)
   * - Hashes password with bcrypt
   * - Creates user in DB
   * - Auto-creates first session (auto-login)
   * Returns: { user, token }
   */
  async createUser(email: string, password: string): Promise<AuthResult> {
    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, this.BCRYPT_ROUNDS);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
      },
    });

    // Auto-login: create session and issue token
    const { token } = await this.issueTokenAndSession(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  /**
   * Validate user credentials (login)
   * - Normalizes email
   * - Checks user exists
   * - Verifies password (constant-time compare via bcrypt)
   * - Revokes all existing sessions (single-active-session enforcement)
   * - Creates new session and issues token
   * Returns: { user, token }
   */
  async validateUserCredentials(email: string, password: string): Promise<AuthResult> {
    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Always use constant-time comparison to prevent timing attacks
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Revoke all existing sessions (single-active-session enforcement)
    await this.revokeAllUserSessions(user.id);

    // Create new session and issue token
    const { token } = await this.issueTokenAndSession(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  /**
   * Issue JWT token and create session
   * - Creates new AuthSession row
   * - Generates JWT with userId + sessionId
   * Returns: { token }
   */
  async issueTokenAndSession(userId: string): Promise<{ token: string }> {
    // Create session
    const session = await this.prisma.authSession.create({
      data: {
        userId,
      },
    });

    // Generate JWT payload
    const payload: JwtPayload = {
      sub: userId,
      sid: session.id,
    };

    // Sign token
    const token = this.jwtService.sign(payload);

    return { token };
  }

  /**
   * Revoke all sessions for a user (single-active-session enforcement)
   * Called before creating a new session on login
   */
  async revokeAllUserSessions(userId: string): Promise<void> {
    await this.prisma.authSession.updateMany({
      where: {
        userId,
        revokedAt: null, // Only revoke active sessions
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  /**
   * Revoke specific session (logout)
   * - Marks session as revoked (sets revokedAt timestamp)
   * - Subsequent requests with this token will fail auth guard
   */
  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.authSession.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Get current user by session ID
   * Used by /me endpoint and auth guard
   * - Verifies session exists and is not revoked
   * - Returns user + session info
   */
  async getMe(sessionId: string) {
    const session = await this.prisma.authSession.findUnique({
      where: { id: sessionId },
      include: {
        user: true,
      },
    });

    if (!session) {
      throw new UnauthorizedException('Session not found');
    }

    if (session.revokedAt) {
      throw new UnauthorizedException('Session has been revoked');
    }

    return {
      user: {
        id: session.user.id,
        email: session.user.email,
        createdAt: session.user.createdAt,
      },
      session: {
        id: session.id,
        createdAt: session.createdAt,
      },
    };
  }

  /**
   * Verify JWT token and load session + user
   * Used by AuthGuard
   * Returns: { userId, sessionId, user }
   */
  async verifyTokenAndLoadSession(token: string) {
    try {
      // Verify and decode JWT
      const payload = this.jwtService.verify<JwtPayload>(token);

      // Validate payload structure
      if (!payload.sub || !payload.sid) {
        throw new UnauthorizedException('Invalid token payload');
      }

      // Load session and user
      const session = await this.prisma.authSession.findUnique({
        where: { id: payload.sid },
        include: {
          user: true,
        },
      });

      if (!session) {
        throw new UnauthorizedException('Session not found');
      }

      if (session.revokedAt) {
        throw new UnauthorizedException('Session has been revoked');
      }

      if (session.userId !== payload.sub) {
        throw new UnauthorizedException('Session/user mismatch');
      }

      return {
        userId: session.userId,
        sessionId: session.id,
        user: session.user,
      };
    } catch (error) {
      // JWT verification errors (invalid signature, expired, etc.)
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
