import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

/**
 * SG_LOCK: SESSIONS_SERVICE_V15
 * Chunk 5: Mission session management
 * ENVIRONMENT_CONTRACT_V1: Create session records
 *
 * Responsibilities:
 * - Create mission session start records
 * - Track session state (active/completed/aborted)
 */

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new mission session
   * Returns sessionId
   */
  async createSession(userId: string, mode: string): Promise<{ sessionId: string; mode: string }> {
    // Create session record
    const session = await this.prisma.session.create({
      data: {
        userId,
        mode,
        status: 'active',
        currentTurnIndex: 0,
        progressPct: 0,
      },
    });

    return {
      sessionId: session.id,
      mode: session.mode,
    };
  }
}
