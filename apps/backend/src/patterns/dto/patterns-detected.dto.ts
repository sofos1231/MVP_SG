import { PatternFamily } from '@socialgym/contracts';
import { Grade } from '@socialgym/contracts';
import { MissionState } from '../../dynamics/dto/mission-state.dto';

export type SeverityTier = 'LOW' | 'MEDIUM' | 'HIGH';
export type Polarity = 'POS' | 'NEG' | 'NEUTRAL';

export interface TurnData {
  turnIndex: number;
  userMessage: string;
  aiResponse?: string;
  grade?: Grade;
  checksPassed?: number;
  numericScore?: number;
}

export interface PatternEvidenceRef {
  turnIndex?: number;
  hookId?: string;
  messageId?: string;
}

export interface PatternDetected {
  patternCode: string;
  family: PatternFamily;
  severityTier: SeverityTier;
  polarity: Polarity;
  evidenceRefs: PatternEvidenceRef[];
}

export interface PatternsDetected {
  patterns: PatternDetected[];
}

export type RarityTier = 'NONE' | 'S' | 'S_PLUS';

export interface RaritySelection {
  rarityTier: RarityTier;              // only S / S_PLUS trigger micro-interactions
  microFeedbackCode: 'NONE' | 'BLUE_GLOW' | 'GOLD_GLOW';
  shouldOfferTapReward: boolean;        // true only for S_PLUS
}

export interface DetectPatternsInput {
  sessionId: string;
  turns: TurnData[];
  missionState: MissionState;
}
