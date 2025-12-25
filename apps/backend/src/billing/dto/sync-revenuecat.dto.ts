import { IsString, IsNotEmpty, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for syncing RevenueCat entitlements from client SDK
 * POST /v1/billing/revenuecat/sync
 */

class EntitlementData {
  @IsString()
  expiresDate!: string | null;

  @IsString()
  @IsNotEmpty()
  productIdentifier!: string;
}

export class SyncRevenueCatDto {
  @IsString()
  @IsNotEmpty()
  appUserId!: string;

  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  entitlements!: Record<string, EntitlementData>;
}
