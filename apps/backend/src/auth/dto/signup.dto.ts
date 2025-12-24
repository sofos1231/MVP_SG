import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';

/**
 * SG_LOCK: SIGNUP_DTO_V15
 * Signup request DTO with validation
 * Real implementation in Chunk 4
 */
export class SignupDto {
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password!: string;
}
