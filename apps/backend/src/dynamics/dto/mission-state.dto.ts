export type MissionStatus = 'active' | 'completed' | 'failed';

export interface MissionState {
  mood: number;        // -100..100
  tension: number;     // 0..100 (interpreted as "awkwardness/pressure")
  progressPct: number; // 0..100 monotonic
  status: MissionStatus;

  moodHistory?: Array<{ turnIndex: number; mood: number }>;
}
