import { IsString, IsNotEmpty, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for RevenueCat webhook events
 * POST /v1/billing/revenuecat/webhook
 * POST /v1/billing/rc/webhook
 */

class RevenueCatEvent {
  @IsString()
  @IsNotEmpty()
  id!: string;

  @IsString()
  @IsNotEmpty()
  type!: string;

  @IsString()
  @IsNotEmpty()
  app_user_id!: string;

  @IsString()
  @IsNotEmpty()
  product_id!: string;

  @IsArray()
  @IsString({ each: true })
  entitlement_ids!: string[];

  @IsString()
  @IsNotEmpty()
  period_type!: string;

  @IsNumber()
  purchased_at_ms!: number;

  @IsNumber()
  expiration_at_ms!: number | null;
}

export class RevenueCatWebhookDto {
  @ValidateNested()
  @Type(() => RevenueCatEvent)
  event!: RevenueCatEvent;
}
