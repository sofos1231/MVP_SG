import { IsString, IsIn } from 'class-validator';

/**
 * DTO for starting a mission session
 * POST /v1/sessions/start
 */

export class StartSessionDto {
  @IsString()
  @IsIn(['PRACTICE_HUB', 'TINDER_SWIPE', 'FREEPLAY'])
  mode!: 'PRACTICE_HUB' | 'TINDER_SWIPE' | 'FREEPLAY';
}
