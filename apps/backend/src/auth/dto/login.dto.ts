import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

/**
 * SG_LOCK: LOGIN_DTO_V15
 * Login request DTO with validation
 * Real implementation in Chunk 4
 */
export class LoginDto {
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}
