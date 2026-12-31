import { IsEmail, IsString, IsUUID } from 'class-validator';

export class VerifySignupCodeDto {
  @IsEmail()
  email!: string;

  @IsUUID()
  verificationId!: string;

  @IsString()
  code!: string;
}
