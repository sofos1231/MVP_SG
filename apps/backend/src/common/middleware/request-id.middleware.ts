import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * SG_LOCK: REQUEST_ID_MIDDLEWARE_V15
 * Generates and attaches a unique requestId to each incoming request
 * Used for tracing and correlation across services
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Check if request ID already exists (from upstream proxy/load balancer)
    const existingId = req.headers['x-request-id'] as string;

    // Use existing ID or generate new one
    const requestId = existingId || uuidv4();

    // Attach to request object (extend Express Request type)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (req as any).id = requestId;

    // Also set response header for client visibility
    res.setHeader('X-Request-Id', requestId);

    next();
  }
}
