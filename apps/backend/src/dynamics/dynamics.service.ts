import { Injectable } from '@nestjs/common';
import { Grade } from '@socialgym/contracts';
import { MissionState } from './dto/mission-state.dto';
import { MessageEvaluation } from '../scoring/dto/evaluate-message.dto';

export interface UpdateDynamicsInput {
  sessionId: string; // plumbing only; Lane B owns persistence
  turnIndex: number;
  messageEvaluation: MessageEvaluation;
  aiResponse: string;
  prevState?: MissionState;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function deltaFromGrade(grade: Grade): { moodDelta: number; tensionDelta: number; progressBase: number } {
  switch (grade) {
    case Grade.S_PLUS:
      return { moodDelta: 12, tensionDelta: -6, progressBase: 18 };
    case Grade.S:
      return { moodDelta: 8, tensionDelta: -4, progressBase: 16 };
    case Grade.A:
      return { moodDelta: 4, tensionDelta: -2, progressBase: 14 };
    case Grade.B:
      return { moodDelta: 1, tensionDelta: 0, progressBase: 12 };
    case Grade.C:
      return { moodDelta: -4, tensionDelta: 3, progressBase: 10 };
    default:
      return { moodDelta: -10, tensionDelta: 7, progressBase: 8 }; // D
  }
}

@Injectable()
export class DynamicsService {
  async updateDynamics(input: UpdateDynamicsInput): Promise<MissionState> {
    const prev: MissionState = input.prevState ?? {
      mood: 0,
      tension: 30,
      progressPct: 0,
      status: 'active',
      moodHistory: [],
    };

    const { moodDelta, tensionDelta, progressBase } = deltaFromGrade(input.messageEvaluation.grade);
    const progressDelta = progressBase; // deterministic, monotonic driver

    const nextMood = clamp(prev.mood + moodDelta, -100, 100);
    const nextTension = clamp(prev.tension + tensionDelta, 0, 100);
    const rawProgress = clamp(prev.progressPct + progressDelta, 0, 100);
    const nextProgress = Math.max(prev.progressPct, rawProgress); // monotonic lock

    const history = Array.isArray(prev.moodHistory) ? [...prev.moodHistory] : [];
    history.push({ turnIndex: input.turnIndex, mood: nextMood });

    // status rules (deterministic)
    let status: 'active' | 'completed' | 'failed' = 'active';
    if (nextProgress >= 100) status = 'completed';
    // conservative failure rule (avoid interfering with Lane B mission-end):
    if (nextMood <= -90 && input.turnIndex >= 2 && input.messageEvaluation.checksPassed === 0) {
      status = 'failed';
    }

    return {
      mood: nextMood,
      tension: nextTension,
      progressPct: nextProgress,
      status,
      moodHistory: history.slice(-200),
    };
  }
}
