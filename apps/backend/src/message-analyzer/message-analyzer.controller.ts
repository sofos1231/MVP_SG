/**
 * SocialGym V15 - Message Analyzer Controller
 * Lane D: Message Analyzer endpoints
 */

import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { MessageAnalyzerService } from './message-analyzer.service';

class AnalyzeMessageDto {
  message!: string;
}

@Controller('analyzer')
export class MessageAnalyzerController {
  constructor(private readonly messageAnalyzerService: MessageAnalyzerService) {}

  /**
   * POST /v1/analyzer/message
   * Analyze a message and get improvement suggestions (PREMIUM only)
   */
  @Post('message')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async analyzeMessage(
    @Body() dto: AnalyzeMessageDto,
    @Request() req: AuthenticatedRequest,
  ) {
    const isPremium = req.user.entitlementTier === 'PREMIUM';
    return this.messageAnalyzerService.analyzeMessage(dto.message, isPremium);
  }
}
